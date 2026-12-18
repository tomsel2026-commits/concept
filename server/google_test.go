package main

import (
	"crypto"
	"crypto/rand"
	"crypto/rsa"
	"crypto/sha256"
	"encoding/base64"
	"encoding/json"
	"net/http/httptest"
	"strings"
	"testing"
	"time"
)

func TestGoogleCredential(t *testing.T) {
	key, err := rsa.GenerateKey(rand.Reader, 2048)
	if err != nil {
		t.Fatal(err)
	}
	keys := func(kid string) (*rsa.PublicKey, error) { return &key.PublicKey, nil }
	encode := base64.RawURLEncoding.EncodeToString
	now := time.Now().Unix()
	issued := now
	token := func(exp int64) string {
		payload, _ := json.Marshal(map[string]any{"iss": "https://accounts.google.com", "aud": "client", "sub": "123", "nonce": "once", "iat": issued, "exp": exp})
		msg := encode([]byte(`{"alg":"RS256","kid":"test"}`)) + "." + encode(payload)
		h := sha256.Sum256([]byte(msg))
		sig, e := rsa.SignPKCS1v15(rand.Reader, key, crypto.SHA256, h[:])
		if e != nil {
			t.Fatal(e)
		}
		return msg + "." + encode(sig)
	}
	validToken := token(now + 3600)
	if claims, err := verifyGoogle(validToken, "client", "once", keys); err != nil || claims.Sub != "123" {
		t.Fatal("valid credential rejected")
	}
	issued = now + 83
	if _, err := verifyGoogle(token(now+3600), "client", "once", keys); err != nil {
		t.Fatal("83-second clock offset rejected", err)
	}
	issued = now + 300
	if _, err := verifyGoogle(token(now+3600), "client", "once", keys); err != clockSkew {
		t.Fatal("excessive clock offset accepted")
	}
	issued = now
	for _, bad := range [][3]string{{validToken, "other", "once"}, {validToken, "client", "other"}, {token(now - 10), "client", "once"}, {validToken + "a", "client", "once"}} {
		if _, err := verifyGoogle(bad[0], bad[1], bad[2], keys); err == nil {
			t.Fatal("accepted invalid credential")
		}
	}
}
func TestAuthOrigin(t *testing.T) {
	for origin, status := range map[string]int{"https://other.example": 403, "http://127.0.0.1:8787": 200} {
		w := httptest.NewRecorder()
		r := httptest.NewRequest("POST", "http://127.0.0.1:8787/auth/config", strings.NewReader(""))
		r.Header.Set("Origin", origin)
		r.Header.Set("X-TIG", "1")
		auth(w, r)
		if w.Code != status {
			t.Fatal(w.Code)
		}
	}
}
