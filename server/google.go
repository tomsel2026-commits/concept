package main

import (
	"crypto"
	"crypto/rsa"
	"crypto/sha256"
	"crypto/x509"
	"encoding/base64"
	"encoding/hex"
	"encoding/json"
	"encoding/pem"
	"errors"
	"io"
	"log"
	"net/http"
	"os"
	"strings"
	"time"
)

const sessionCookie = "tig_session"

const maxFutureSkew = 180 // seconds, only for iat. Never extend expiration.
var clockSkew = errors.New("clock behind Google")
var expired = errors.New("expired sign-in")
var keysUnavailable = errors.New("Google signing keys unavailable")
var rejected = errors.New("invalid Google credential")

// The public web client ID can be installed without rebuilding the site.
func clientID() string {
	v := os.Getenv("GOOGLE_CLIENT_ID")
	if v == "" {
		b, _ := os.ReadFile("../../../work/google-client-id.txt")
		v = string(b)
	}
	v = strings.TrimSpace(v)
	if !strings.HasSuffix(v, ".apps.googleusercontent.com") {
		return ""
	}
	return v
}

func googleKey(kid string) (*rsa.PublicKey, error) {
	client := http.Client{Timeout: 8 * time.Second}
	res, err := client.Get("https://www.googleapis.com/oauth2/v1/certs")
	if err != nil {
		return nil, err
	}
	defer res.Body.Close()
	var keys map[string]string
	if res.StatusCode != 200 || json.NewDecoder(io.LimitReader(res.Body, 65536)).Decode(&keys) != nil {
		return nil, rejected
	}
	block, _ := pem.Decode([]byte(keys[kid]))
	if block == nil {
		return nil, rejected
	}
	cert, err := x509.ParseCertificate(block.Bytes)
	if err != nil {
		return nil, err
	}
	key, ok := cert.PublicKey.(*rsa.PublicKey)
	if !ok {
		return nil, rejected
	}
	return key, nil
}

type identity struct {
	Sub, Name, Iss, Aud, Nonce, Azp string
	Exp, Iat                        int64
}

func verifyGoogle(token, aud, nonce string, keyFor func(string) (*rsa.PublicKey, error)) (identity, error) {
	var empty, claims identity
	var header struct{ Alg, Kid string }
	parts := strings.Split(token, ".")
	decode := base64.RawURLEncoding.DecodeString
	if len(parts) != 3 || aud == "" || nonce == "" {
		return empty, rejected
	}
	h, e := decode(parts[0])
	if e != nil || json.Unmarshal(h, &header) != nil || header.Alg != "RS256" || header.Kid == "" {
		return empty, rejected
	}
	body, e := decode(parts[1])
	if e != nil || json.Unmarshal(body, &claims) != nil {
		return empty, rejected
	}
	now := time.Now().Unix()
	if claims.Aud != aud || claims.Azp != "" && claims.Azp != aud || claims.Nonce != nonce || claims.Sub == "" || !valid(claims.Iss, "accounts.google.com", "https://accounts.google.com") {
		return empty, rejected
	}
	if claims.Exp <= now || claims.Iat < now-660 {
		return empty, expired
	}
	if claims.Iat > now+maxFutureSkew {
		return empty, clockSkew
	}
	sig, e := decode(parts[2])
	if e != nil {
		return empty, rejected
	}
	key, e := keyFor(header.Kid)
	if e != nil {
		return empty, keysUnavailable
	}
	hash := sha256.Sum256([]byte(parts[0] + "." + parts[1]))
	if rsa.VerifyPKCS1v15(key, crypto.SHA256, hash[:], sig) != nil {
		return empty, rejected
	}
	return claims, nil
}

func digest(s string) string { sum := sha256.Sum256([]byte(s)); return hex.EncodeToString(sum[:]) }
func cookie(w http.ResponseWriter, name, value string, seconds int) {
	http.SetCookie(w, &http.Cookie{Name: name, Value: value, Path: "/", HttpOnly: true, SameSite: http.SameSiteStrictMode, MaxAge: seconds})
}

func auth(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Cache-Control", "no-store")
	if r.Method != "POST" || r.Header.Get("X-TIG") != "1" || r.Header.Get("Origin") != "http://"+r.Host || !valid(r.Host, "127.0.0.1:8787", "localhost:8787") {
		w.WriteHeader(403)
		return
	}
	switch r.URL.Path {
	case "/auth/logout":
		if c, e := r.Cookie(sessionCookie); e == nil {
			if _, e = db.Exec("DELETE FROM tig_sessions WHERE token=$1", digest(c.Value)); e != nil {
				w.WriteHeader(500)
				return
			}
		}
		cookie(w, sessionCookie, "", -1)
		w.WriteHeader(204)
	case "/auth/config":
		nonce := id() + id()
		cookie(w, "tig_nonce", nonce, 600)
		w.Header().Set("Content-Type", "application/json")
		json.NewEncoder(w).Encode(map[string]string{"clientId": clientID(), "nonce": nonce})
	case "/auth/google":
		nonce, e := r.Cookie("tig_nonce")
		var input struct{ Credential string }
		if e != nil || json.NewDecoder(http.MaxBytesReader(w, r.Body, 16384)).Decode(&input) != nil {
			w.WriteHeader(400)
			return
		}
		claims, e := verifyGoogle(input.Credential, clientID(), nonce.Value, googleKey)
		if e != nil {
			log.Printf("Google sign-in: %v", e)
			switch e {
			case clockSkew:
				http.Error(w, "clock", 401)
			case expired:
				http.Error(w, "expired", 401)
			case keysUnavailable:
				http.Error(w, "keys", 503)
			default:
				http.Error(w, "invalid", 401)
			}
			return
		}
		name := strings.TrimSpace(claims.Name)
		if name == "" {
			name = "Member"
		}
		owner := "google:" + digest(claims.Sub)
		tx, e := db.BeginTx(r.Context(), nil)
		if e != nil {
			w.WriteHeader(500)
			return
		}
		defer tx.Rollback()
		token := id() + id()
		_, e = tx.Exec("INSERT INTO users(id,owner_hash,slot,name,provider) VALUES($1,$2,8,$3,'Google') ON CONFLICT(owner_hash,slot) DO NOTHING", id(), owner, name)
		if e == nil {
			_, e = tx.Exec("DELETE FROM tig_sessions WHERE expires<=now()")
		}
		if e == nil {
			_, e = tx.Exec("INSERT INTO tig_sessions(token,owner_hash,expires) VALUES($1,$2,now()+interval '7 days')", digest(token), owner)
		}
		if e != nil || tx.Commit() != nil {
			w.WriteHeader(500)
			return
		}
		cookie(w, "tig_nonce", "", -1)
		cookie(w, sessionCookie, token, 604800)
		w.WriteHeader(204)
	default:
		http.NotFound(w, r)
	}
}
