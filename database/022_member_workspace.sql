CREATE TABLE member_profiles (
  email TEXT PRIMARY KEY COLLATE NOCASE,
  display_name TEXT NOT NULL CHECK(length(display_name) BETWEEN 1 AND 60),
  program TEXT NOT NULL CHECK(length(program) <= 80),
  bio TEXT NOT NULL CHECK(length(bio) <= 500),
  listed INTEGER NOT NULL DEFAULT 0 CHECK(listed IN (0,1))
);

CREATE TABLE study_tasks (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT NOT NULL COLLATE NOCASE,
  course TEXT NOT NULL CHECK(length(course) BETWEEN 1 AND 30),
  title TEXT NOT NULL CHECK(length(title) BETWEEN 1 AND 150),
  due TEXT NOT NULL,
  done INTEGER NOT NULL DEFAULT 0 CHECK(done IN (0,1))
);
CREATE INDEX study_tasks_owner ON study_tasks(email, done, due);
