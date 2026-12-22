-- Todo dato pertenece a un usuario, aunque haya una sola cuenta.
-- La sub-fase 0.4 agrega lo necesario para iniciar sesión.
CREATE TABLE users (
  id uuid PRIMARY KEY,
  name text NOT NULL CHECK (name <> ''),
  created_at timestamptz NOT NULL DEFAULT now()
);
