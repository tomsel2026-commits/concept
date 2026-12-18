CREATE TABLE IF NOT EXISTS topics (
 id INTEGER PRIMARY KEY, name TEXT UNIQUE NOT NULL
);


INSERT INTO topics VALUES (1,'Housing'),(2,'Healthcare'),(3,'Access to Medical Care'),(4,'Safety'),(5,'Transport'),(6,'Environment') ON CONFLICT(id) DO UPDATE SET name=excluded.name;
CREATE TABLE IF NOT EXISTS users (
 id TEXT PRIMARY KEY, owner_hash TEXT NOT NULL, slot INTEGER NOT NULL,
 name TEXT NOT NULL, country TEXT CHECK(country IN ('gp','jp','de','us')),
 topic INTEGER REFERENCES topics(id),
 provider TEXT CHECK(provider IN ('Gmail','X','Instagram','Telegram')),
 age INTEGER CHECK(age BETWEEN 1 AND 120),
 gender TEXT, education TEXT, race TEXT, occupation TEXT,
 UNIQUE(owner_hash,slot), UNIQUE(id,country)
);

CREATE TABLE IF NOT EXISTS ideas (
 id TEXT PRIMARY KEY,
 author TEXT NOT NULL, country TEXT NOT NULL,
 topic INTEGER NOT NULL REFERENCES topics(id),
 body TEXT NOT NULL CHECK(length(trim(body)) BETWEEN 1 AND 1200),
 created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
 FOREIGN KEY(author,country) REFERENCES users(id,country)
);
CREATE INDEX IF NOT EXISTS ideas_recent ON ideas(created_at DESC,id);

INSERT INTO users(id,owner_hash,slot,name,country) VALUES
 ('demo1','seed',1,'Maya','gp'),('demo2','seed',2,'Leon','de'),
 ('demo3','seed',3,'Yuki','jp'),('demo4','seed',4,'Sam','us')
 ON CONFLICT(id) DO UPDATE SET name=excluded.name;
INSERT INTO ideas(id,author,country,topic,body) VALUES
 ('seed1','demo1','gp',3,'Send a mobile clinic to smaller islands twice a month and post schedules at the docks.'),
 ('seed2','demo2','de',1,'Publish a list of vacant municipal apartments with expected renovation dates.'),
 ('seed3','demo3','jp',4,'Install motion-activated crosswalk lights near schools.'),
 ('seed4','demo4','us',2,'Offer free monthly first aid classes in public libraries.')
 ON CONFLICT(id) DO UPDATE SET body=excluded.body;


INSERT INTO ideas(id,author,country,topic,body) VALUES
 ('seed5','demo4','us',5,'Run a neighborhood bus from the station after the last evening train.'),
 ('seed6','demo4','us',6,'Install drinking fountains in city parks for refilling reusable bottles.'),
 ('seed7','demo2','de',5,'Add covered bicycle parking near subway transfer stations.'),
 ('seed8','demo1','gp',6,'Collect used fishing nets at docks for recycling.'),
 ('seed9','demo3','jp',5,'Show carriage occupancy on platform displays before trains arrive.')
 ON CONFLICT(id) DO UPDATE SET body=excluded.body;

-- A vote must reference an idea and a voter from the same country.
CREATE UNIQUE INDEX IF NOT EXISTS ideas_id_country ON ideas(id,country);
CREATE TABLE IF NOT EXISTS votes (
 idea TEXT NOT NULL,
 voter TEXT NOT NULL,
 country TEXT NOT NULL,
 choice SMALLINT NOT NULL CHECK(choice IN (-1,1)),
 PRIMARY KEY (idea,voter),
 FOREIGN KEY (idea,country) REFERENCES ideas(id,country) ON DELETE CASCADE,
 FOREIGN KEY (voter,country) REFERENCES users(id,country) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS votes_by_voter ON votes(voter);
INSERT INTO users(id,owner_hash,slot,name,country,topic) VALUES
 ('demo5','seed',5,'Olivia','us',6),
 ('demo6','seed',6,'James','us',6),
 ('demo7','seed',7,'Emma','us',6)
 ON CONFLICT(id) DO UPDATE SET name=excluded.name;

UPDATE users u SET name=s.name FROM users s WHERE s.owner_hash='seed' AND u.slot=s.slot AND u.owner_hash<>'seed' AND u.name<>s.name;
UPDATE users SET name='Guest' WHERE slot=0 AND name='Гость';
ALTER TABLE users DROP CONSTRAINT IF EXISTS users_provider_check;
ALTER TABLE users ADD CONSTRAINT users_provider_check CHECK(provider IN ('Google','Gmail','X','Instagram','Telegram'));
CREATE TABLE IF NOT EXISTS tig_sessions (
 token TEXT PRIMARY KEY, owner_hash TEXT NOT NULL, expires TIMESTAMPTZ NOT NULL
);
