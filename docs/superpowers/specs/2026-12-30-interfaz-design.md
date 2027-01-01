# Interfaz del diseño final

Estado: propuesta en marcha. Thomi pidió «hacer realidad el boceto de Figma» y todavía no respondió a la propuesta; se construye en una rama aparte y se puede cambiar.

## Intención

Ver y corregir el diseño final en la app real, en PC y celular, antes de programar la lógica de cada pantalla.

## Objetivos

- Todas las pantallas de las páginas «UI Escritorio» y «UI Móvil» del [Figma](https://www.figma.com/design/bAApyFx9bdvvVwf1YKEjJd), navegables, sobre la app que ya existe.
- Los colores, tipografías, textos e iconos del diseño.
- Inicio de sesión con usuario y contraseña funcionando como hoy.
- Lista para un VPS: sin rutas de Windows, sin servicios externos nuevos y sin recursos cargados desde otros sitios (las fuentes van dentro de la app).

## Fuera de alcance

- Lógica de estudio, IA, subida de archivos, clima real, música y pagos.
- Acceso con Google o Innovarh: los botones se ven y avisan que todavía no están disponibles.
- Publicar en el VPS (sub-fase 0.6, en pausa).

## Enfoques considerados

1. **Interfaz completa con datos de ejemplo** (elegido al empezar). El diseño se ve entero en poco tiempo; las pantallas todavía no guardan nada real. Después Thomi pidió sacar los datos de ejemplo para empezar a construir, y las pantallas quedaron vacías.
2. **Cada pantalla completa antes de la siguiente.** Se puede usar antes, pero el diseño tarda mucho en verse y Rutas depende de Materiales y de la IA.
3. **Rehacer la app de cero.** Descartado: la base actual (React, Fastify, SQLite, sesión) ya sirve en la PC y en un VPS.

## Cómo está hecho

- CSS propio con las variables de Figma como tokens. Sin Tailwind ni librerías de componentes.
- No hay datos de ejemplo. `apps/web/src/data.ts` define los tipos (fechas, estados, números, no frases armadas) y arranca vacío, para que después lo llene la API sin tocar las pantallas. Las pruebas cargan sus propios datos.
- Los textos de la interfaz siguen en español e inglés.
- Los widgets elegidos y su orden se guardan en el navegador: cada dispositivo tiene los suyos.
- Los botones de lo que todavía no existe avisan «Todavía no está disponible».

## Decisiones de Claude, para revisar

- El diseño solo tiene tema claro. El tema oscuro que ya existía se mantiene, con colores derivados de la paleta.
- «Mis widgets» llama «Grande» a Sesión rápida, pero en el dibujo de Inicio ocupa dos columnas de una fila. Vale el dibujo de Inicio.
- El diseño mezcla «tú» y «vos» (por ejemplo «Inicia sesión» y «Fijate»). Se copian los textos tal como están en Figma.
- El diseño no muestra el estado del servidor; solo aparece un aviso cuando no responde.
