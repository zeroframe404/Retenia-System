# Retenia

Aplicación web de estudio que mide si dominas cada concepto y elige cómo practicarlo.

Está en la fase 0: todavía no hay nada que usar. El [plan por fases](docs/plan.md) explica qué se construye y en qué orden.

## Desarrollo

Hace falta Node 26.

```sh
npm ci
npm run check
```

Las normas de trabajo están en [CLAUDE.md](CLAUDE.md).

## Abrirla en tu computadora

Hacen falta [Node 26](https://nodejs.org/) y [Docker](https://www.docker.com/products/docker-desktop/), que corre la base de datos. Copia `.env.example` con el nombre `.env` y, en la carpeta del repositorio:

```
docker compose -f compose.dev.yaml up -d
npm ci
npm run build
npm run account:create
npm start
```

Después entra a http://localhost:3000. Para cerrarla, pulsa Ctrl+C.

`account:create` pide tu nombre y una clave de 12 caracteres o más. Solo hace falta la primera vez. Si olvidas la clave, `npm run account:password` pone otra.

Hasta que haya HTTPS, Retenia solo se abre desde la misma computadora.

## Copias de seguridad

`npm run db:backup` guarda una copia en la carpeta `backups`. Para restaurarla, crea una base vacía, pon su dirección en `DATABASE_URL` y ejecuta `npm run db:restore -- backups/<archivo>`. Retenia nunca restaura sobre una base con datos.

Las copias usan `pg_dump` y `pg_restore`, que vienen con PostgreSQL. Su versión debe ser igual o mayor que la de la base.
