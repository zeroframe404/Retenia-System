-- La cuenta se crea desde la terminal del servidor, siempre con clave.
ALTER TABLE users ADD COLUMN password_hash text NOT NULL;
CREATE UNIQUE INDEX users_name_key ON users (lower(name));

-- Se guarda la huella del código de sesión: leer esta tabla no permite entrar.
CREATE TABLE sessions (
  token_hash bytea PRIMARY KEY,
  user_id uuid NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz NOT NULL
);
CREATE INDEX sessions_user_id_idx ON sessions (user_id);
