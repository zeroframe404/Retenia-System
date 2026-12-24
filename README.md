# Retenia

Aplicación web de estudio que mide si dominas cada concepto y elige cómo practicarlo.

Está en la fase 0: solo se pueden probar algunos ejercicios sueltos en el Laboratorio, sin guardar nada. El [plan por fases](docs/plan.md) explica qué se construye y en qué orden.

## Desarrollo

Hace falta Node 26.

```sh
npm ci
npm run check
```

Las normas de trabajo están en [CLAUDE.md](CLAUDE.md).

## Usarla en Windows

Hace falta [Node 26](https://nodejs.org/). En la carpeta de escritorio (`release/Retenia`), haz doble clic en «Abrir Retenia». Los datos y las copias diarias quedan en `%LOCALAPPDATA%\Retenia`, fuera de esa carpeta, así que actualizar la app no los toca. `LEEME.txt` explica cómo apagarla y cómo restaurar una copia.

Para armar esa carpeta desde el código:

```
npm ci
npm run release
```

## Programar

`npm ci` y después `npm run dev`. Los datos de prueba quedan en la carpeta `data`. El resto de los comandos está en `CLAUDE.md`.
