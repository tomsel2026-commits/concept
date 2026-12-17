CREATE TABLE IF NOT EXISTS topics (
 id INTEGER PRIMARY KEY, name TEXT UNIQUE NOT NULL
);
INSERT INTO topics VALUES (1,'Жильё'),(2,'Здравоохранение'),(3,'Доступность медицинской помощи'),(4,'Безопасность') ON CONFLICT DO NOTHING;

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
 ('demo1','seed',1,'Майя','gp'),('demo2','seed',2,'Леон','de'),
 ('demo3','seed',3,'Юки','jp'),('demo4','seed',4,'Сэм','us')
 ON CONFLICT DO NOTHING;
INSERT INTO ideas(id,author,country,topic,body) VALUES
 ('seed1','demo1','gp',3,'Организовать выездной приём врача на небольших островах дважды в месяц. Публиковать расписание на пристанях.'),
 ('seed2','demo2','de',1,'Составить открытый список пустующих муниципальных квартир и указать, когда в них закончится ремонт.'),
 ('seed3','demo3','jp',4,'Установить у школ подсветку переходов, которая включается при приближении пешеходов.'),
 ('seed4','demo4','us',2,'Раз в месяц проводить в библиотеках бесплатные занятия по первой помощи.')
 ON CONFLICT DO NOTHING;

INSERT INTO topics VALUES (5,'Транспорт'),(6,'Экология') ON CONFLICT DO NOTHING;
INSERT INTO ideas(id,author,country,topic,body) VALUES
 ('seed5','demo4','us',5,'Запустить вечерний автобус от железнодорожной станции до жилых кварталов после прибытия последнего поезда.'),
 ('seed6','demo4','us',6,'Установить в городских парках питьевые фонтанчики для наполнения многоразовых бутылок.'),
 ('seed7','demo2','de',5,'Оборудовать крытые велопарковки у пересадочных станций метро.'),
 ('seed8','demo1','gp',6,'Организовать сбор рыболовных сетей на причалах для переработки.'),
 ('seed9','demo3','jp',5,'Показывать заполненность вагонов на табло станций до прибытия поезда.')
 ON CONFLICT DO NOTHING;
