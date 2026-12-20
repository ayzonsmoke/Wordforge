CREATE TABLE puzzles (day TEXT PRIMARY KEY, answer TEXT NOT NULL);
--> statement-breakpoint
CREATE TABLE runs (day TEXT NOT NULL,player TEXT NOT NULL,guesses TEXT NOT NULL DEFAULT '[]',name TEXT,score INTEGER,turns INTEGER,PRIMARY KEY(day,player));
--> statement-breakpoint
CREATE INDEX ordered ON runs(day,score DESC,turns) WHERE name IS NOT NULL;
