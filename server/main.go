package main

import (
	"crypto/rand"
	"crypto/sha256"
	"database/sql"
	_ "embed"
	"encoding/hex"
	"encoding/json"
	_ "github.com/lib/pq"
	"io"
	"log"
	"net/http"
	"os"
	"strings"
	"unicode/utf8"
)

//go:embed schema.sql
var schema string
var db *sql.DB

type request struct {
	Idea                                                                       string
	Choice                                                                     int
	Action, User, Country, Body, Provider, Gender, Education, Race, Occupation string
	Topic                                                                      int
	Age                                                                        *int
}

func id() string { var b [16]byte; rand.Read(b[:]); return hex.EncodeToString(b[:]) }
func api(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Cache-Control", "no-store")
	invalid := func() {
		http.Error(w, "Check your country, topic and form fields.", 400)
	}
	token, e := hex.DecodeString(r.Header.Get("X-Concept"))
	if e != nil || len(token) != 32 || r.Method != "POST" {
		invalid()
		return
	}
	sum := sha256.Sum256(token)
	owner := hex.EncodeToString(sum[:])
	signed := false
	if c, err := r.Cookie(sessionCookie); err == nil {
		var account string
		err = db.QueryRow("SELECT owner_hash FROM tig_sessions WHERE token=$1 AND expires>now()", digest(c.Value)).Scan(&account)
		if err == nil {
			signed = true
			owner = account
		} else if err != sql.ErrNoRows {
			w.WriteHeader(500)
			return
		}
	}
	var q request
	d := json.NewDecoder(http.MaxBytesReader(w, r.Body, 16384))
	d.DisallowUnknownFields()
	if d.Decode(&q) != nil || d.Decode(&struct{}{}) != io.EOF {
		invalid()
		return
	}
	failure := func(err error) { log.Print(err); http.Error(w, "Database unavailable.", 500) }
	tx, e := db.BeginTx(r.Context(), nil)
	if e != nil {
		failure(e)
		return
	}
	defer tx.Rollback()
	var result sql.Result
	if q.Action != "load" {
		var allowed bool
		if err := tx.QueryRow("SELECT EXISTS(SELECT 1 FROM users WHERE owner_hash=$1 AND id=$2 AND slot<>0)", owner, q.User).Scan(&allowed); err != nil || !allowed {
			invalid()
			return
		}
	}
	switch q.Action {
	case "load":
		if signed {
			break
		}
		_, e = tx.Exec("INSERT INTO users(id,owner_hash,slot,name) VALUES($1,$2,0,'Guest') ON CONFLICT DO NOTHING", id(), owner)
		if e == nil {
			_, e = tx.Exec("INSERT INTO users(id,owner_hash,slot,name,country,topic) SELECT $1||id,$2,slot,name,country,topic FROM users WHERE owner_hash='seed' ON CONFLICT DO NOTHING", id(), owner)
		}
	case "country":
		if !valid(q.Country, "us", "de", "jp", "gp") {
			invalid()
			return
		}
		result, e = tx.Exec("UPDATE users SET country=$1 WHERE id=$2 AND owner_hash=$3 AND country IS NULL", q.Country, q.User, owner)
	case "topic":
		result, e = tx.Exec("UPDATE users SET topic=$1 WHERE id=$2 AND owner_hash=$3 AND EXISTS(SELECT 1 FROM topics WHERE id=$1)", q.Topic, q.User, owner)
	case "profile":
		if !valid(q.Provider, "", "Gmail", "X", "Instagram", "Telegram") || q.Age != nil && (*q.Age < 1 || *q.Age > 120) {
			invalid()
			return
		}
		for _, s := range []string{q.Gender, q.Education, q.Race, q.Occupation} {
			if utf8.RuneCountInString(s) > 100 || strings.ContainsRune(s, 0) {
				invalid()
				return
			}
		}
		if signed {
			q.Provider = "Google"
		}
		result, e = tx.Exec("UPDATE users SET provider=nullif($1,''),age=$2,gender=nullif($3,''),education=nullif($4,''),race=nullif($5,''),occupation=nullif($6,'') WHERE id=$7 AND owner_hash=$8", q.Provider, q.Age, q.Gender, q.Education, q.Race, q.Occupation, q.User, owner)
	case "vote":
		if (q.Choice != 1 && q.Choice != -1) || q.Idea == "" || len(q.Idea) > 64 || strings.ContainsRune(q.Idea, 0) {
			invalid()
			return
		}
		result, e = tx.Exec(`INSERT INTO votes(idea,voter,country,choice)
 SELECT i.id,u.id,i.country,$1 FROM ideas i JOIN users u ON u.country=i.country
 WHERE i.id=$2 AND u.id=$3 AND u.owner_hash=$4
 ON CONFLICT (idea,voter) DO UPDATE SET choice=excluded.choice`, q.Choice, q.Idea, q.User, owner)
	case "idea":
		q.Body = strings.TrimSpace(q.Body)
		if q.Body == "" || utf8.RuneCountInString(q.Body) > 1200 || strings.ContainsRune(q.Body, 0) {
			invalid()
			return
		}
		result, e = tx.Exec("INSERT INTO ideas(id,author,country,topic,body) SELECT $1,id,country,topic,$2 FROM users WHERE id=$3 AND owner_hash=$4 AND country=$5 AND topic=$6", id(), q.Body, q.User, owner, q.Country, q.Topic)
	default:
		invalid()
		return
	}
	if e != nil {
		failure(e)
		return
	}
	if result != nil {
		if n, _ := result.RowsAffected(); n != 1 {
			invalid()
			return
		}
	}
	var data []byte
	e = tx.QueryRow(`SELECT json_build_object(
 'users',(SELECT json_agg(u ORDER BY slot) FROM (SELECT id,slot,name,country,topic,provider,age,gender,education,race,occupation,
 coalesce((SELECT json_object_agg(idea,choice) FROM votes WHERE voter=users.id),'{}') AS votes FROM users WHERE owner_hash=$1) u),
 'topics',(SELECT json_agg(t ORDER BY id) FROM topics t),
 'ideas',coalesce((SELECT json_agg(i) FROM (SELECT ideas.id,users.name,ideas.country,ideas.topic,body,
 coalesce(v.positive,0) AS positive,coalesce(v.negative,0) AS negative
 FROM ideas JOIN users ON users.id=author
 LEFT JOIN (SELECT idea,count(*) FILTER (WHERE choice=1) AS positive,count(*) FILTER (WHERE choice=-1) AS negative FROM votes GROUP BY idea) v ON v.idea=ideas.id ORDER BY created_at DESC,ideas.id) i),'[]'))`, owner).Scan(&data)
	if e != nil {
		failure(e)
		return
	}
	if e = tx.Commit(); e != nil {
		failure(e)
		return
	}
	w.Header().Set("Content-Type", "application/json")
	w.Write(data)
}
func valid(s string, opts ...string) bool {
	for _, o := range opts {
		if o == s {
			return true
		}
	}
	return false
}
func main() {
	var e error
	db, e = sql.Open("postgres", os.Getenv("DATABASE_URL"))
	if e != nil {
		log.Fatal(e)
	}
	if _, e = db.Exec(schema); e != nil {
		log.Fatal(e)
	}
	http.HandleFunc("/auth/", auth)
	http.HandleFunc("/api.php", api)
	http.Handle("/", http.FileServer(http.Dir("../out")))
	log.Fatal(http.ListenAndServe("127.0.0.1:8787", nil))
}
