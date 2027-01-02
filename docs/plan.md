# Plan por fases de Retenia

> Copia del [documento del plan](https://claude.ai/artifact/TAHF1LFpMNZ1ESQEzZSpF7), del 21 de diciembre de 2026. Si algo cambia, se actualizan los dos.

Retenia es una aplicación web que se usa en la computadora de Thomi y mide si dominas cada concepto y elige cómo practicarlo. Se construye en nueve fases. La 2 ya sirve para estudiar a diario, y la 7 completa la idea principal.

> Los [requisitos, versión 2](https://claude.ai/artifact/Fk6s5GaKDRV2xpoek1aWRj), del 22 de diciembre de 2026, amplían este plan y agregan las fases 9 a 13. Todavía no están incorporados aquí.

## Decisiones pendientes

El plan asume la opción indicada en cada punto.

1. **¿Para quién es?** Decidido el 22 de diciembre de 2026: solo para Thomi, con una cuenta y sin registro público ni pagos. Los datos se guardan por usuario desde el inicio.
2. **¿Dónde se usa?** Decidido el 23 de diciembre de 2026: en la computadora de Thomi, con Windows. La publicación en un VPS queda en pausa.
3. **¿Qué tema usamos de prueba?** Asumo un tema tuyo real, con dos o tres documentos. Hace falta para la fase 3.
4. **¿Puede la IA leer tus documentos?** Asumo que sí: usa tu propia clave, guardada en tu computadora, y envía solo los pasajes necesarios. Hace falta para la fase 4.

## Alcance

Retenia no puede distinguirse solo por juntar notas, tarjetas, PDF e IA, porque RemNote ya lo hace. Su [página de inicio](https://www.remnote.com/) y la de [precios](https://www.remnote.com/pricing) anuncian FSRS, calendario de exámenes, tutor con IA, exámenes de práctica, corrección de explicaciones y seguimiento por tema.

La apuesta es otra: que el programa sepa qué te falta para dominar cada concepto y elija el método que lo resuelve. No vi las tres primeras ideas de esta lista en esas dos páginas, aunque no he probado RemNote por dentro.

- **Dominio con varias pruebas.** Un concepto exige recordarlo, explicarlo y aplicarlo, no solo acertar tarjetas.
- **Mapa de requisitos.** Si fallas en derivadas por no dominar límites, Retenia te lleva a límites.
- **Sesión dirigida.** Cada día combina métodos según tu punto débil y el tiempo que tengas.
- **IA verificable.** Todo lo que genera cita el pasaje exacto de tu fuente, y tú lo apruebas.
- **Datos tuyos.** Todo vive en tu computadora y se puede exportar.

Quedan fuera de este plan la colaboración en tiempo real, un mercado de mazos, los complementos de terceros y las clases con profesores.

## Métodos de aprendizaje

La base son la recuperación activa y el repaso espaciado, los dos únicos métodos con utilidad alta en la [revisión de Dunlosky y colegas (2013)](https://scholars.duke.edu/publication/954654). Los demás se añaden donde aportan una prueba distinta de que entiendes el tema.

| Método                   | Qué haces en Retenia                                    | Evidencia                               | Fase |
| ------------------------ | ------------------------------------------------------- | --------------------------------------- | ---- |
| Recuperación activa      | Respondes de memoria antes de ver la solución           | Utilidad alta                           | 2    |
| Repaso espaciado         | Cada tarjeta vuelve cuando estás por olvidarla          | Utilidad alta                           | 2    |
| Preguntas de «¿por qué?» | Justificas por qué algo es cierto                       | Utilidad moderada                       | 5    |
| Autoexplicación          | Explicas el concepto con tus palabras y ves qué faltó   | Utilidad moderada                       | 5    |
| Práctica intercalada     | Mezclas problemas de tipos parecidos para distinguirlos | Utilidad moderada; depende del material | 5    |
| Problemas graduados      | Pasas de un ejemplo resuelto a resolverlo sin ayuda     | Sin revisar para este plan              | 5    |
| Recuerdo libre           | Escribes todo lo que recuerdas de un tema en blanco     | Variante de la recuperación activa      | 5    |

Intercalar no conviene siempre. Según PubMed, un metaanálisis de 59 estudios halló un efecto medio moderado (g = 0,42) y uno menor en matemáticas (g = 0,34). Con listas de palabras fue mejor estudiar por bloques (g = −0,39) ([Brunmair y Richter, 2019](https://doi.org/10.1037/bul0000209)). Por eso Retenia intercalará problemas y categorías parecidas, no vocabulario.

Subrayar, resumir y releer quedaron con utilidad baja en la misma revisión. Se podrá subrayar para crear preguntas, pero no contará como avance.

## Cómo se mide el dominio

Un concepto queda dominado cuando pasas tres pruebas distintas (recordar, explicar y aplicar) y lo mantienes con el tiempo. Una racha de tarjetas acertadas en una tarde no alcanza.

```mermaid
flowchart LR
  D[Diagnóstico] --> P[Practicar con el método elegido]
  P --> R[Registrar la prueba]
  R --> E[Actualizar nivel y certeza]
  E --> Q{¿Dominado?}
  Q -- no --> P
  Q -- sí --> M[Mantener con repasos]
```

Diagnóstico · qué sabes y qué te falta\
Practicar · con el método elegido\
Registrar la prueba · acierto, ayuda y confianza\
Actualizar la estimación · nivel y grado de certeza\
¿Dominado? · las tres pruebas y el tiempo\
Mantener · repasos cada vez más lejanos\
no: se refuerza lo que falló\
sí

Propongo estas reglas iniciales, que se ajustarán con tus datos:

- **Nivel:** la probabilidad estimada de que lo sepas es de 0,95 o más. Es el umbral habitual, y [un estudio de 2025](https://educationaldatamining.org/edm2025/proceedings/2025.EDM.short-papers.4/2025.EDM.short-papers.4.pdf) vio mejoras en la lección siguiente con 0,98.
- **Certeza:** se muestra aparte del nivel. Con pocas respuestas, Retenia dirá «faltan pruebas» en vez de dar un porcentaje, siguiendo la [distinción de Pelánek](https://www.fi.muni.cz/~xpelanek/publications/mastery-modeling.pdf).
- **Tiempo:** hacen falta aciertos sin ayuda en dos días separados por al menos una semana. Este plazo es una propuesta mía.
- **Olvido:** si la retención prevista baja de 0,90, el concepto pasa a «necesita repaso».
- **Sin aplicación posible:** en temas de pura memoria, como vocabulario, puedes quitar la prueba de aplicar.

## Tecnología y datos

Retenia es una aplicación web escrita entera en TypeScript. Se abre desde el navegador y corre en la propia computadora, sin Docker ni otros servicios. Claude elige la tecnología; si al medirla una pieza resulta lenta, solo esa pieza pasa a Rust o WebAssembly.

| Pieza      | Elección                                                                | Motivo                                                    |
| ---------- | ----------------------------------------------------------------------- | --------------------------------------------------------- |
| Interfaz   | React y Vite                                                            | Ecosistema amplio y pruebas rápidas                       |
| Servidor   | [Fastify](https://www.npmjs.com/package/fastify) sobre Node.js          | Mismo lenguaje que la interfaz y pocas piezas             |
| Datos      | SQLite, incluido en Node                                                | Un solo archivo, sin instalar nada y sin demora de red    |
| Escritorio | Carpeta con un archivo de servidor y accesos de Windows                 | Se abre con doble clic y se actualiza sin tocar los datos |
| Editor     | [Tiptap](https://www.npmjs.com/package/@tiptap/core), sobre ProseMirror | Permite bloques propios, como conceptos y tarjetas        |
| Repaso     | [ts-fsrs](https://www.npmjs.com/package/ts-fsrs)                        | Su versión 6 usa FSRS-7 por defecto, con licencia MIT     |
| PDF        | [PDF.js](https://www.npmjs.com/package/pdfjs-dist)                      | Da el texto y su posición, necesarios para citar          |
| IA         | API de Claude, detrás de una interfaz propia                            | Se puede cambiar de proveedor sin tocar el resto          |

SQLite reemplazó a PostgreSQL en la 0.5. PostgreSQL convenía para varios usuarios en un servidor, y exigía instalarlo o usar Docker. Con una sola persona, SQLite es más simple y rápido, y también sirve en un VPS. Su búsqueda de texto ignora acentos, pero no reduce las palabras a su raíz en español; se resolverá en la 1.4.

En la propia computadora no se pide clave: Retenia solo acepta conexiones de ese equipo y rechaza a otras páginas web. Si algún día se publica, el inicio de sesión de la 0.4 es obligatorio. Usarla desde el teléfono necesita esa publicación o una conexión en la red de casa.

La lógica de estudio va separada del servidor y de la interfaz, para poder probarla sola y reutilizarla en el teléfono sin conexión.

El modelo de datos se apoya en cinco objetos:

- **Nota:** bloques de texto enlazados entre sí.
- **Concepto:** la unidad que se domina, con sus requisitos previos.
- **Fuente:** un documento dividido en pasajes con posición exacta.
- **Ejercicio:** tarjeta, pregunta, explicación o problema, ligado a un concepto y, si existe, a un pasaje.
- **Intento:** cada respuesta, con fecha, resultado, ayuda usada y confianza. Nunca se modifica ni se borra al estudiar.

El registro de intentos existe desde la fase 2. Así el dominio podrá calcularse más tarde con todo tu historial, y recalcularse si cambian las reglas.

## Diseño acordado y notas para programar

Decidido por Thomi el 23 y el 24 de diciembre de 2026 sobre los [wireframes en Figma](https://www.figma.com/design/bAApyFx9bdvvVwf1YKEjJd). Aquí queda lo que no se ve en ellos. Los wireframes fijan qué hay en cada pantalla; el diseño visual viene después.

### Rutas de aprendizaje

- **Un solo formato: lineal.** Reemplaza las formas Lineal, Ramificado y Libre y los extras opcionales que tenía «Crear ruta».
- **Cómo se crea:** pones un nombre, subes o eliges materiales (PDF, videos, clases grabadas y otros), y Retenia mezcla los temas de todos en un solo itinerario. La ruta se crea directamente, sin vista previa del itinerario, para no aburrir a quien estudia.
- **Materiales elegidos:** antes de generar se ven en una lista que separa los que vienen de la pestaña Materiales de los subidos aparte, desde «Crear ruta». Cada uno se puede quitar.
- **Estructura:** Módulo, Sección y Lección, en ese orden.
- **Fuentes, por defecto:** el itinerario sale únicamente de los materiales cargados y seleccionados. No se agrega nada que no esté en ellos.
- **Opción contraria, apagada por defecto:** la IA busca en internet para complementar esas fuentes.
- **Mapa:** camino de lecciones al estilo Duolingo, centrado y a todo el ancho, sin panel lateral, igual en PC y en móvil. La lección actual se abre con «Empezar».

Propuestas de Claude, sin confirmar:

- Cada lección guarda de qué material y de qué pasaje sale.
- Lo que la IA encuentre en internet se guarda como una fuente más, marcada como «Internet», para que toda cita siga existiendo literalmente en una fuente. La búsqueda necesita conexión y cuenta para el límite de gasto.
- Las rutas todavía no tienen una sub-fase asignada. Necesitan las fases 3 (fuentes) y 4 (IA). Falta decidir qué se puede hacer con ellas sin IA.

### Materiales

- «Nuevo archivo» permite elegir uno o varios archivos.
- La columna «Estado» dice «Listo» cuando todo está subido; mientras tanto, cuánto va, por ejemplo «3 de 5 elementos subidos».
- Además están «Subir archivos desde carpeta», «Subir por URL» y arrastrar archivos. Qué se admite por URL (páginas web, videos y demás) se define al programarlo.
- Las pizarras no se suben: son material que genera la IA.

### Inicio y widgets

- Cada dispositivo tiene sus propios widgets y su propio orden. El de la PC se cambia en la PC y el del celular en el celular, porque las pantallas tienen tamaños distintos. La vista previa del orden usa el tamaño de esa pantalla.
- Tamaños fijos: chico, ancho, alto y grande.
- «Galería» muestra los disponibles; «Mis widgets», los que están en Inicio, para configurarlos, quitarlos u ordenarlos.
- Clima y reloj usan tu ubicación o un lugar elegido. Al detectarla, Retenia pregunta si la deja fija. El reloj puede ser digital, de agujas o ambos.

### Actividades, evaluaciones y flashcards

- No se dibujan en los wireframes. Cada tipo de ejercicio, evaluación y flashcard tiene su propia interfaz, que se diseña al agregarlo y programarlo.

### Exámenes

- «Nuevo examen» pide nombre, materia, fecha del examen, días de estudio (de lunes a domingo), tiempo por día (un número, en horas o minutos) y los temas que entran.
- «Avanzado», junto al tiempo por día, permite un tiempo distinto para cada día, en horas o minutos; por ejemplo, lunes 1 hora, martes 30 minutos, jueves 2 horas y sábado 15 minutos.
- Propuesta de Claude, sin confirmar: la materia es una ruta, los temas salen de ella y el peso de cada uno es opcional. Con esos datos se arma el plan de estudio.

### Progreso

- Tiene «Exportar» y «Compartir». Cómo funcionan se define al programarlos.

### Acceso

- Pantalla de inicio de sesión con usuario, contraseña y «Iniciar sesión con Google», y otra para cuando se cierra la sesión.
- Notas de Claude, sin confirmar: sigue habiendo una sola cuenta y no hay registro desde la web, así que Google solo dejaría entrar a esa cuenta. Para programarlo hay que crear una credencial de acceso en Google y tener conexión. El uso local sigue sin pedir clave.

### En todas las pantallas

- La campanita de notificaciones va en la fila del encabezado.
- A la derecha de la campanita va el icono de usuario, con un menú desplegable.
- Propuesta de Claude, sin confirmar: el menú muestra el nombre, «Mi perfil», «Ajustes» y «Cerrar sesión». En el uso local no hay sesión que cerrar, así que esa opción solo aparece cuando se entra con clave.
- No hay un Tutor general: los tutores de IA van por materia, así que no existe la pestaña «Tutor».
- El botón «IA», abajo a la derecha, abre un globo de chat: el asistente de Retenia, tomando como referencia el de RemNote.
- El asistente es general y no sirve para estudiar una materia. Explica cómo usar la app, hace acciones pedidas (por ejemplo, crear la fecha de examen de una materia), mira la pestaña «Progreso» y sugiere cosas.
- Propuesta de Claude, sin confirmar: antes de borrar o reemplazar datos, el asistente pide confirmación, y nunca modifica los intentos de estudio.
- La moneda se llama Neurobits.

### Color, semáforo y evolución

Pedido por Thomi el 1 de enero de 2027: jugar más con los colores y los diseños, mostrar siempre un semáforo o una evolución, y que al entrar den ganas de competir y de ir por más.

Resuelto por Claude, a revisar por Thomi (las reglas están en `packages/core/src/motivation.ts`):

- Todas las pantallas con menú y el fin de sesión tienen un marcador. En Inicio es grande; en el resto, una franja.
- **Semáforo:** apagado hasta la primera sesión. Rojo si para cumplir la meta semanal hacen falta todos los días que quedan o ya no alcanzan; amarillo si hay repasos pendientes; verde si no.
- **Evolución:** Semilla, Brote, Planta, Árbol y Bosque, con 0, 1, 5, 15 y 40 conceptos dominados. El nivel baja si un concepto deja de estar dominado.
- **Competencia:** contra uno mismo, porque hay una sola cuenta: los repasos de esta semana contra los de la anterior, y la racha récord.
- Al apagar las recompensas en Ajustes se ocultan la carrera, la meta semanal y el récord; quedan el semáforo y la planta.
- Cada sección tiene su color. El azul sigue marcando lo dominado y el naranja, lo que toca hacer ahora.
- Después Thomi pidió menos cuadrículas, «que quede como que es todo una sola cosa»: cada pantalla es una sola hoja, con el marcador arriba y el contenido sin recuadros (`styles/sheet.css`).

### Tono de los textos

Pedido por Thomi el 2 de enero de 2027: que los textos inviten y motiven. Aprobó los textos y el trato de «vos».

- La interfaz en español habla de «vos», como el portal de Innovarh.
- Las pantallas vacías invitan al próximo paso en vez de decir que no hay nada.
- Se anima sin culpa, sin apuro falso y sin elogios exagerados. Se reconoce lo que de verdad pasó.
- Los errores dicen con claridad qué falló y qué hacer, y cada botón dice qué hace.

## Fases

Son nueve fases, y desde la 2 ya puedes estudiar con Retenia a diario. Cada sub-fase es un pull request con sus pruebas. Una fase se cierra cuando cumple sus criterios y el CI pasa en Ubuntu y Windows.

### Fase 0. Cimientos

Estado: 0.1 a 0.5 hechas; sigue la fase 1. La 0.6 está en pausa.

- 0.1 Estructura del repositorio, normas de trabajo en CLAUDE.md y CI.
- 0.2 Servidor e interfaz mínimos, conectados y adaptados al teléfono, en español e inglés.
- 0.3 Base de datos con migraciones, copia de seguridad y restauración.
- 0.4 Inicio de sesión con una cuenta, sin registro público.
- 0.5 Uso local en Windows: abrir con doble clic, sin instalar servicios, y copia diaria automática.
- 0.6 En pausa: publicación en un VPS con HTTPS, copias diarias fuera del servidor y vuelta a la versión anterior.

**Se cierra cuando** abres Retenia con doble clic en tu computadora, la cierras, la vuelves a abrir y los datos siguen ahí. Una copia restaurada es idéntica a la original.

### Interfaz del diseño final

Estado: construida sin datos de ejemplo (las pantallas arrancan vacías) y con color, semáforo y evolución, pendiente de que Thomi la revise. No forma parte de las nueve fases: se hace antes para ver y corregir el diseño en la app. Detalle en [la especificación](superpowers/specs/2026-12-30-interfaz-design.md).

- Todas las pantallas de «UI Escritorio» y «UI Móvil» del [Figma](https://www.figma.com/design/bAApyFx9bdvvVwf1YKEjJd), navegables en PC y celular.
- Las pantallas leen sus datos de `apps/web/src/data.ts`, que arranca vacío. Cada fase llena su parte con datos reales.
- Google e Innovarh avisan que todavía no están disponibles. Falta saber cómo funciona el acceso con Innovarh.
- Provisional: la regla de Neurobits (`packages/core/src/neurobits.ts`).

**Se cierra cuando** Thomi la recorre en su computadora y en el celular y da por bueno el diseño.

### Fase 1. Notas y conceptos

- 1.1 Editor de bloques con guardado automático, fórmulas e imágenes.
- 1.2 Enlaces entre notas y lista de referencias entrantes.
- 1.3 Conceptos como objetos propios dentro de las notas.
- 1.4 Búsqueda y exportación a Markdown.

**Se cierra cuando** la búsqueda responde en menos de 200 ms con 10.000 bloques y cerrar la pestaña de golpe pierde como máximo 2 segundos de escritura.

### Fase 2. Tarjetas y repaso espaciado

- 2.1 Tarjetas de pregunta, de huecos y de respuesta escrita, creadas desde la nota.
- 2.2 Programación con FSRS y registro de intentos.
- 2.3 Sesión de repaso con teclado, deshacer y retención deseada.
- 2.4 Tarjetas sobre imágenes e importación desde Anki.

**Se cierra cuando** las fechas coinciden con ts-fsrs en una simulación de 500 repasos y completas una semana de estudio real.

### Fase 3. Biblioteca de fuentes

- 3.1 Importar PDF, Word, Markdown y páginas web.
- 3.2 Dividir cada fuente en pasajes según su estructura.
- 3.3 Visor con subrayado, y crear notas o tarjetas desde un pasaje.

**Se cierra cuando** cada cita abre la página correcta y resalta el texto exacto en un conjunto de 20 documentos de prueba.

### Fase 4. IA con citas

- 4.1 Conexión con la IA, control de gasto y uso normal sin ella.
- 4.2 Proponer conceptos, tarjetas y preguntas desde una fuente.
- 4.3 Bandeja para aprobar, corregir o descartar cada propuesta.
- 4.4 Preguntas al tutor, respondidas con pasajes de tus fuentes.

**Se cierra cuando** el programa comprueba que toda cita existe literalmente en la fuente y tú das por buenas al menos 45 de 50 tarjetas de prueba.

### Fase 5. Métodos más allá de la tarjeta

- 5.1 Recuerdo libre, comparado con los puntos clave de la fuente.
- 5.2 Explicar con tus palabras y preguntas de «¿por qué?».
- 5.3 Problemas graduados, con pistas que se registran como ayuda.
- 5.4 Práctica intercalada entre conceptos parecidos.

**Se cierra cuando** cada método guarda sus intentos en el mismo registro y también funciona sin IA, con autoevaluación guiada.

### Fase 6. Mapa y dominio

- 6.1 Requisitos entre conceptos, con detección de ciclos.
- 6.2 Estimación de nivel y certeza a partir de los intentos.
- 6.3 Prueba de diagnóstico al empezar un tema.
- 6.4 Mapa visual que explica por qué cada concepto está como está.

**Se cierra cuando** el estado de cualquier concepto puede reconstruirse desde sus intentos y las predicciones superan a un simple promedio de aciertos con tus datos.

### Fase 7. Director de estudio

- 7.1 Sesión diaria que elige concepto y método según el tiempo disponible.
- 7.2 Plan hacia una fecha de examen.
- 7.3 Simulacros de examen y comparación entre tu confianza y tu resultado.

**Se cierra cuando** cada elección muestra su motivo y completas un tema real de principio a fin.

### Fase 8. Teléfono y uso sin conexión

- 8.1 Retenia instalable en el teléfono y la computadora desde el navegador.
- 8.2 Repasos sin conexión, que se envían al volver a tenerla.

**Se cierra cuando** dos dispositivos que repasaron sin conexión terminan con los mismos datos al reconectarse, sin perder intentos.

## Riesgos

El mayor riesgo es construir mucho antes de estudiar con ello. Por eso la fase 2 termina con una semana de uso real.

| Riesgo                                             | Cómo se reduce                                                                                                                                                                                           |
| -------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| La IA genera preguntas erróneas                    | Cita obligatoria y aprobación tuya. Un [estudio con unos 60 estudiantes](https://arxiv.org/abs/2507.05629) vio mejor retención con preguntas generadas (89 % frente a 73 %), pero pide revisarlas a mano |
| El dominio parece exacto sin serlo                 | Nivel y certeza separados, y reglas visibles                                                                                                                                                             |
| Las sesiones exigen demasiado                      | Límite diario de tiempo y prioridad a lo más débil                                                                                                                                                       |
| Cambiar el modelo de datos con historial real      | Migraciones probadas y copia automática antes de cada una                                                                                                                                                |
| El uso sin conexión llega tarde y obliga a rehacer | Identificadores únicos y registro de intentos inmutable desde el inicio                                                                                                                                  |

En local, el mayor riesgo es perder la computadora o su disco: las copias diarias están en el mismo equipo, así que conviene llevar una a otro lugar de vez en cuando. Si se publica, se suman los accesos ajenos: sesión obligatoria, HTTPS, límite de intentos y actualizaciones de seguridad.
