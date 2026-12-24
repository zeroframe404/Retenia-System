# Retenia

Aplicación web de estudio que mide si dominas cada concepto y elige cómo practicarlo. El plan, con las fases y sus criterios de cierre, está en `docs/plan.md`. Los requisitos vigentes, con sus códigos, están en la [versión 2](https://claude.ai/artifact/Fk6s5GaKDRV2xpoek1aWRj).

## Antes de programar

- Lee en `docs/plan.md` la fase en curso y su criterio de cierre.
- Haz una sola sub-fase por pull request. Si el plan es ambiguo, pregunta; si supones algo, dilo en el PR.
- Al terminar una sub-fase, actualiza la línea «Estado» de su fase en el plan.

## Comandos

- `npm ci` instala las dependencias (Node 26, ver `.nvmrc`).
- `npm run dev` abre la app en http://localhost:5173 y se actualiza al guardar.
- `npm run build` y luego `npm start` la abren compilada, en http://localhost:3000. Las variables están en `.env.example`.
- `npm run release` arma en `release/Retenia` la versión de escritorio, y `npm run release:smoke` la abre y la prueba.
- `npm run account:create` crea la única cuenta, para cuando se pide entrar, y `npm run account:password` cambia su clave y cierra las sesiones.
- `npm run check` ejecuta estilo, tipos y pruebas, igual que el CI, que además arma y prueba la versión de escritorio.
- `npm run format` corrige el estilo.
- `npx vitest run packages/core/src/id.test.ts` ejecuta un solo archivo de pruebas.

## Estructura

- `packages/core`: lógica de estudio pura. No usa Node, navegador, red ni base de datos. El reloj y el azar se reciben como argumentos. Biome y TypeScript hacen fallar el CI si se rompe esta regla.
- `apps/server`: servidor con Fastify. La API vive en `/api`; el resto de las rutas entrega la interfaz.
- `desktop` y `scripts`: archivos de Windows para abrir Retenia con doble clic, y cómo se arma esa versión.
- `apps/web`: interfaz con React y Vite. Los textos están en `src/messages.ts`.
- `apps/web/src/lab`: el Laboratorio, donde se prueba cada función de estudio aislada y sin guardar nada. Una función nueva se corrige en `packages/core/src/activity.ts`, se muestra en `players.tsx`, lleva dos ejemplos por idioma y pasa a `readyTools` en `catalog.ts`. Al sumarla, di en el PR si necesita otra IA además de Claude.

## Reglas

- Claude elige la tecnología sin consultar. Prioridad: calidad del producto y velocidad para quien la usa.
- Por ahora Retenia se usa en la computadora de Thomi, con Windows y Node 26. No puede depender de Docker ni de otro servicio.
- La base es SQLite, con `node:sqlite`. Las fechas se guardan en milisegundos UTC.
- Los identificadores son UUIDv7 creados con `createId`, para poder crearlos sin conexión.
- Los cambios de base van en `apps/server/migrations`, en un archivo nuevo. Una migración ya fusionada no se edita. Al arrancar se aplican las pendientes, con una copia previa.
- En el uso local no se pide clave, pero se rechaza a otras páginas web (`auth/local.ts`). Si se puede llegar desde otro equipo, toda ruta de `/api` exige sesión, salvo las marcadas con `config: { public: true }`. No existe registro desde la web.
- Los intentos de estudio nunca se modifican ni se borran. El dominio se calcula a partir de ellos.
- Todo dato pertenece a un usuario, aunque por ahora haya una sola cuenta.
- Todo contenido generado por IA cita un pasaje que existe literalmente en la fuente.
- Las claves van en variables de entorno, nunca en el repositorio.
- Código en inglés; comentarios, documentación y PR en español.
- La interfaz está en español e inglés. Ningún texto se escribe en los componentes: va en `messages.ts` en los dos idiomas, y una prueba falla si falta uno.
- Cada cambio de comportamiento lleva su prueba. No se desactivan pruebas para pasar el CI.
- El CI debe pasar en Ubuntu y Windows. El merge lo decide Thomi.
