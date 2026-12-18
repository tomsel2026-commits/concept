package main

import (
	"crypto/sha256"
	"database/sql"
	"encoding/hex"
	"encoding/json"
	"fmt"
	"net/http/httptest"
	"os"
	"strings"
	"testing"
)

func TestIsolation(t *testing.T) {
	url := os.Getenv("TEST_DATABASE_URL")
	if url == "" {
		t.Skip("set TEST_DATABASE_URL")
	}
	var err error
	db, err = sql.Open("postgres", url)
	if err != nil {
		t.Fatal(err)
	}
	defer db.Close()
	if _, err = db.Exec(schema); err != nil {
		t.Fatal(err)
	}
	token := id() + id()
	sum := sha256.Sum256(mustDecode(token))
	owner := fmt.Sprintf("%x", sum)
	defer db.Exec("DELETE FROM users WHERE owner_hash=$1", owner)
	defer db.Exec("DELETE FROM ideas WHERE author IN (SELECT id FROM users WHERE owner_hash=$1)", owner)
	var data struct {
		Users []struct {
			ID, Country, Occupation string
			Votes                   map[string]int
		}
		Ideas []struct {
			ID, Body, Country  string
			Positive, Negative int
		}
	}
	call := func(key, body string, status int) {
		t.Helper()
		rec := httptest.NewRecorder()
		r := httptest.NewRequest("POST", "/api.php", strings.NewReader(body))
		r.Header.Set("X-Concept", key)
		api(rec, r)
		if rec.Code != status {
			t.Fatalf("%d %s", rec.Code, rec.Body.String())
		}
		if status == 200 {
			if err := json.Unmarshal(rec.Body.Bytes(), &data); err != nil {
				t.Fatal(err)
			}
		}
	}
	call(token, `{"action":"load"}`, 200)
	if len(data.Users) != 8 {
		t.Fatal("missing profiles")
	}
	call(token, `{"action":"country","country":"gp","user":"`+data.Users[0].ID+`"}`, 400)
	if _, err = db.Exec("UPDATE users SET country=NULL WHERE id=$1", data.Users[2].ID); err != nil {
		t.Fatal(err)
	}
	u := data.Users[2].ID
	send := func(s string, c int) { t.Helper(); call(token, `{"user":"`+u+`",`+s+`}`, c) }
	send(`"action":"topic","topic":99`, 400)
	send(`"action":"topic","topic":1`, 200)
	send(`"action":"idea","country":"gp","topic":1,"body":"example"`, 400)
	send(`"action":"country","country":"gp"`, 200)
	send(`"action":"country","country":"de"`, 400)
	send(`"action":"profile","occupation":"test"`, 200)
	if data.Users[2].Occupation != "test" {
		t.Fatal("profile")
	}
	send(`"action":"profile","occupation":""`, 200)
	call(id()+id(), `{"user":"`+u+`","action":"idea","country":"gp","topic":1,"body":"example"}`, 400)
	send(`"action":"idea","country":"de","topic":1,"body":"example"`, 400)
	send(`"action":"idea","country":"gp","topic":1,"body":"   "`, 400)
	send(`"action":"idea","country":"gp","topic":1,"body":"example"`, 200)
	call(token, `{"action":"load"}`, 200)
	if data.Ideas[0].Country != "gp" || data.Ideas[0].Body != "example" {
		t.Fatal("idea was not saved")
	}
	idea := data.Ideas[0].ID
	vote := func(key string, slot, choice, status int) {
		t.Helper()
		call(key, fmt.Sprintf(`{"action":"vote","user":"%s","idea":"%s","choice":%d}`, data.Users[slot].ID, idea, choice), status)
	}
	vote(token, 4, 1, 400)
	vote(token, 1, 0, 400)
	vote(id()+id(), 1, 1, 400)
	vote(token, 1, 1, 200)
	vote(token, 1, 1, 200)
	if data.Ideas[0].Positive != 1 || data.Ideas[0].Negative != 0 || data.Users[1].Votes[idea] != 1 {
		t.Fatal("duplicate vote")
	}
	vote(token, 1, -1, 200)
	vote(token, 2, 1, 200)
	call(token, `{"action":"load"}`, 200)
	if data.Ideas[0].Positive != 1 || data.Ideas[0].Negative != 1 || data.Users[1].Votes[idea] != -1 || data.Users[2].Votes[idea] != 1 {
		t.Fatal("changed and independent votes")
	}
	if _, err = db.Exec("INSERT INTO votes VALUES($1,$2,'gp',1)", idea, data.Users[4].ID); err == nil {
		t.Fatal("foreign vote accepted")
	}
	if _, err = db.Exec("INSERT INTO ideas(id,author,country,topic,body) VALUES($1,$2,'de',1,'invalid')", id(), u); err == nil {
		t.Fatal("foreign country accepted")
	}
}
func mustDecode(s string) []byte { b, _ := hex.DecodeString(s); return b }
