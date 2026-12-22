export const languages = ["es", "en"] as const;
export type Language = (typeof languages)[number];

const es = {
  "nav.label": "Principal",
  "nav.home": "Inicio",
  "nav.settings": "Ajustes",
  "nav.skip": "Ir al contenido",
  "home.title": "Todavía no hay nada para repasar",
  "home.body":
    "Aquí verás qué estudiar cada día. Primero hace falta poder crear documentos y tarjetas, que son los próximos pasos de Retenia.",
  "home.curve.title": "Por qué repasar a tiempo",
  "home.curve.body":
    "Sin repaso, lo aprendido se olvida rápido. Cada repaso hecho a tiempo frena la caída, y el siguiente puede esperar más.",
  "home.curve.alt":
    "Dibujo de dos líneas de recuerdo en el tiempo. Sin repasar, la línea cae casi hasta el fondo. Con tres repasos, vuelve a subir en cada uno y cae cada vez más despacio.",
  "home.curve.reviewed": "Con repasos",
  "home.curve.forgotten": "Sin repasar",
  "home.curve.note": "Dibujo ilustrativo, no son tus datos.",
  "server.checking": "Conectando con el servidor…",
  "server.online": "Servidor conectado",
  "server.offline": "Sin conexión con el servidor",
  "server.noDatabase": "La base de datos no responde",
  "server.retry": "Reintentar",
  "settings.title": "Ajustes",
  "settings.scope": "Se guardan en este navegador.",
  "settings.language": "Idioma de la app",
  "settings.theme": "Tema",
  "settings.theme.system": "Igual que el dispositivo",
  "settings.theme.light": "Claro",
  "settings.theme.dark": "Oscuro",
  "settings.textSize": "Tamaño del texto",
  "settings.textSize.normal": "Normal",
  "settings.textSize.large": "Grande",
  "settings.textSize.larger": "Muy grande",
  "notFound.title": "Esta página no existe",
  "notFound.body": "Puede que la dirección esté mal escrita.",
  "notFound.back": "Volver al inicio",
};

export type MessageKey = keyof typeof es;

const en: Record<MessageKey, string> = {
  "nav.label": "Main",
  "nav.home": "Home",
  "nav.settings": "Settings",
  "nav.skip": "Skip to content",
  "home.title": "Nothing to review yet",
  "home.body":
    "This is where you’ll see what to study each day. First you need to be able to create documents and cards, which are the next steps for Retenia.",
  "home.curve.title": "Why review on time",
  "home.curve.body":
    "Without review, you quickly forget what you learned. Each review done on time slows the drop, and the next one can wait longer.",
  "home.curve.alt":
    "Drawing of two memory lines over time. Without review, the line drops almost to the bottom. With three reviews, it climbs back each time and drops more and more slowly.",
  "home.curve.reviewed": "With reviews",
  "home.curve.forgotten": "Without review",
  "home.curve.note": "Illustration only, not your data.",
  "server.checking": "Connecting to the server…",
  "server.online": "Server connected",
  "server.offline": "Can’t reach the server",
  "server.noDatabase": "The database isn’t responding",
  "server.retry": "Try again",
  "settings.title": "Settings",
  "settings.scope": "Saved in this browser.",
  "settings.language": "App language",
  "settings.theme": "Theme",
  "settings.theme.system": "Same as device",
  "settings.theme.light": "Light",
  "settings.theme.dark": "Dark",
  "settings.textSize": "Text size",
  "settings.textSize.normal": "Normal",
  "settings.textSize.large": "Large",
  "settings.textSize.larger": "Extra large",
  "notFound.title": "This page doesn’t exist",
  "notFound.body": "The address may be mistyped.",
  "notFound.back": "Back to home",
};

export const messages: Record<Language, Record<MessageKey, string>> = { es, en };

/** Cada idioma se nombra en su propia lengua, para poder encontrarlo siempre. */
export const languageNames: Record<Language, string> = { es: "Español", en: "English" };
