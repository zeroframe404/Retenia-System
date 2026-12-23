-- Las fechas se guardan en milisegundos desde 1970, en UTC.

-- Todo dato pertenece a un usuario, aunque haya una sola cuenta.
-- Sin clave, la cuenta solo sirve para el uso local, que no pide entrar.
CREATE TABLE users (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL UNIQUE COLLATE NOCASE CHECK (name <> ''),
  password_hash TEXT,
  created_at INTEGER NOT NULL
) STRICT;

-- Se guarda la huella del código de sesión: leer esta tabla no permite entrar.
CREATE TABLE sessions (
  token_hash BLOB PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  expires_at INTEGER NOT NULL
) STRICT, WITHOUT ROWID;
CREATE INDEX sessions_user_id_idx ON sessions (user_id);
