CREATE TABLE wants (day TEXT NOT NULL, platform TEXT NOT NULL, count INTEGER NOT NULL, PRIMARY KEY (day, platform));
CREATE TABLE emails (email TEXT NOT NULL, platform TEXT NOT NULL, day TEXT NOT NULL, PRIMARY KEY (email, platform));
