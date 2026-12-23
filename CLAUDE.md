# Retenia

Aplicación web de estudio, alojada en un VPS, que mide si dominas cada concepto y elige cómo practicarlo. El plan, con las fases y sus criterios de cierre, está en `docs/plan.md`. Los requisitos vigentes, con sus códigos, están en la [versión 2](https://claude.ai/artifact/Fk6s5GaKDRV2xpoek1aWRj).

## Antes de programar

- Lee en `docs/plan.md` la fase en curso y su criterio de cierre.
- Haz una sola sub-fase por pull request. Si el plan es ambiguo, pregunta; si supones algo, dilo en el PR.
- Al terminar una sub-fase, actualiza la línea «Estado» de su fase en el plan.

## Comandos

- `npm ci` instala las dependencias (Node 26, ver `.nvmrc`).
- `docker compose -f compose.dev.yaml up -d` enciende la base de datos. Antes, copia `.env.example` como `.env`.
- `npm run dev` abre la app en http://localhost:5173 y se actualiza al guardar.
- `npm run build` y luego `npm start` la abren como en el servidor, en http://localhost:3000. `HOST` y `PORT` cambian la dirección.
- `npm run db:migrate`, `npm run db:backup` y `npm run db:restore -- <archivo>` manejan la base. Requieren haber compilado, y las copias usan `pg_dump` y `pg_restore`.
- `npm run account:create` crea la única cuenta y `npm run account:password` cambia su clave y cierra las sesiones.
- `npm run check` ejecuta estilo, tipos y pruebas, igual que el CI. Las pruebas con base de datos solo corren si `TEST_DATABASE_URL` apunta a un PostgreSQL cuyo usuario pueda crear bases.
- `npm run format` corrige el estilo.
- `npx vitest run packages/core/src/id.test.ts` ejecuta un solo archivo de pruebas.

## Estructura

- `packages/core`: lógica de estudio pura. No usa Node, navegador, red ni base de datos. El reloj y el azar se reciben como argumentos. Biome y TypeScript hacen fallar el CI si se rompe esta regla.
- `apps/server`: servidor con Fastify. La API vive en `/api`; el resto de las rutas entrega la interfaz.
- `apps/web`: interfaz con React y Vite. Los textos están en `src/messages.ts`.

## Reglas

- Los identificadores son UUIDv7 creados con `createId`, para poder crearlos sin conexión.
- Los cambios de base van en `apps/server/migrations`, en un archivo nuevo. Una migración ya fusionada no se edita. Al arrancar, el servidor hace una copia y aplica las pendientes.
- Toda ruta de `/api` exige sesión, salvo las marcadas con `config: { public: true }`. No existe registro desde la web.
- Los intentos de estudio nunca se modifican ni se borran. El dominio se calcula a partir de ellos.
- Todo dato pertenece a un usuario, aunque por ahora haya una sola cuenta.
- Todo contenido generado por IA cita un pasaje que existe literalmente en la fuente.
- Las claves van en variables de entorno, nunca en el repositorio.
- Código en inglés; comentarios, documentación y PR en español.
- La interfaz está en español e inglés. Ningún texto se escribe en los componentes: va en `messages.ts` en los dos idiomas, y una prueba falla si falta uno.
- Cada cambio de comportamiento lleva su prueba. No se desactivan pruebas para pasar el CI.
- El CI debe pasar en Ubuntu y Windows. El merge lo decide Thomi.
