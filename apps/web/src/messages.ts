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
  "login.title": "Entra a Retenia",
  "login.name": "Nombre",
  "login.password": "Clave",
  "login.submit": "Entrar",
  "login.submitting": "Entrando…",
  "login.error.credentials": "El nombre o la clave no coinciden.",
  "login.error.attempts": "Demasiados intentos. Espera 15 minutos y vuelve a probar.",
  "login.error.server": "No se pudo entrar porque el servidor no responde bien. Prueba de nuevo.",
  "login.noAccount.title": "Falta crear tu cuenta",
  "login.noAccount.body":
    "Se crea desde el servidor, para que nadie más pueda registrarse. En la carpeta de Retenia, ejecuta:",
  "login.noAccount.retry": "Ya la creé",
  "session.failed.title": "No se pudo abrir Retenia",
  "session.failed.body": "Retenia está apagada o no responde. Si la cerraste, vuelve a abrirla.",
  "server.checking": "Conectando con el servidor…",
  "server.online": "Servidor conectado",
  "server.offline": "Sin conexión con el servidor",
  "server.retry": "Reintentar",
  "ai.title": "Inteligencia artificial",
  "ai.body":
    "Retenia usa Claude con tu propia clave. Sin ella, todo lo que no necesita IA funciona igual.",
  "ai.step.open": "Abre",
  "ai.step.link": "la página de claves de Anthropic",
  "ai.step.create":
    "Crea una clave con «Create key». En «Scope», elige un espacio de trabajo, no «Organization».",
  "ai.step.paste": "Cópiala y pégala aquí. Anthropic la muestra una sola vez.",
  "ai.key": "Clave de Anthropic",
  "ai.save": "Guardar la clave",
  "ai.saving": "Comprobando…",
  "ai.privacy":
    "Queda guardada en el equipo donde corre Retenia, y solo se envía a Anthropic. El uso se cobra en tu cuenta de Anthropic, donde puedes poner un límite de gasto.",
  "ai.saved": "Clave guardada. Termina en",
  "ai.test": "Probar con Claude",
  "ai.testing": "Esperando a Claude…",
  "ai.test.cost": "La prueba le pide una frase a Claude. Cuesta menos de un centavo de dólar.",
  "ai.change": "Cambiar",
  "ai.remove": "Quitar",
  "ai.cancel": "Cancelar",
  "ai.remove.confirm":
    "¿Quitar la clave? Anthropic no la vuelve a mostrar: si no la tienes copiada, tendrás que crear otra.",
  "ai.remove.yes": "Sí, quitarla",
  "ai.reply": "Claude respondió:",
  "ai.loadFailed": "No se pudo saber si hay una clave guardada.",
  "ai.error.invalid_key":
    "Anthropic no reconoce esta clave. Revisa que esté completa y que no haya vencido.",
  "ai.error.no_workspace":
    "Esta clave no está asociada a un espacio de trabajo. Crea otra y, en «Scope», elige uno.",
  "ai.error.no_access":
    "La clave existe, pero no tiene permiso para usar Claude. Revísala en la página de Anthropic.",
  "ai.error.no_credit":
    "Claude rechazó el pedido. Lo más común es que falte saldo en tu cuenta de Anthropic.",
  "ai.error.spend_limit": "Llegaste al límite de gasto de tu cuenta de Anthropic.",
  "ai.error.busy": "Claude no pudo responder ahora. Prueba de nuevo en un rato.",
  "ai.error.offline": "No se pudo llegar a Anthropic. Revisa tu conexión a internet.",
  "ai.error.server": "Retenia no pudo completar el pedido. Prueba de nuevo.",
  "settings.title": "Ajustes",
  "settings.account": "Cuenta",
  "settings.signedInAs": "Entraste como",
  "settings.signOut": "Cerrar sesión",
  "settings.signOut.error": "No se pudo cerrar la sesión. Prueba de nuevo.",
  "settings.scope": "El idioma, el tema y el tamaño se guardan en este navegador.",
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
  "login.title": "Sign in to Retenia",
  "login.name": "Name",
  "login.password": "Password",
  "login.submit": "Sign in",
  "login.submitting": "Signing in…",
  "login.error.credentials": "The name or password doesn’t match.",
  "login.error.attempts": "Too many attempts. Wait 15 minutes and try again.",
  "login.error.server": "Couldn’t sign in because the server isn’t responding properly. Try again.",
  "login.noAccount.title": "Your account hasn’t been created",
  "login.noAccount.body":
    "It’s created on the server, so nobody else can sign up. In the Retenia folder, run:",
  "login.noAccount.retry": "I’ve created it",
  "session.failed.title": "Couldn’t open Retenia",
  "session.failed.body": "Retenia is off or not responding. If you closed it, open it again.",
  "server.checking": "Connecting to the server…",
  "server.online": "Server connected",
  "server.offline": "Can’t reach the server",
  "server.retry": "Try again",
  "ai.title": "Artificial intelligence",
  "ai.body":
    "Retenia uses Claude with your own key. Without it, everything that doesn’t need AI still works.",
  "ai.step.open": "Open",
  "ai.step.link": "Anthropic’s API keys page",
  "ai.step.create":
    "Create a key with “Create key”. Under “Scope”, choose a workspace, not “Organization”.",
  "ai.step.paste": "Copy it and paste it here. Anthropic shows it only once.",
  "ai.key": "Anthropic key",
  "ai.save": "Save the key",
  "ai.saving": "Checking…",
  "ai.privacy":
    "It’s stored on the computer that runs Retenia and is sent only to Anthropic. Usage is charged to your Anthropic account, where you can set a spending limit.",
  "ai.saved": "Key saved. It ends in",
  "ai.test": "Try it with Claude",
  "ai.testing": "Waiting for Claude…",
  "ai.test.cost": "The test asks Claude for one sentence. It costs less than one US cent.",
  "ai.change": "Change",
  "ai.remove": "Remove",
  "ai.cancel": "Cancel",
  "ai.remove.confirm":
    "Remove the key? Anthropic won’t show it again: if you don’t have a copy, you’ll need to create another.",
  "ai.remove.yes": "Yes, remove it",
  "ai.reply": "Claude replied:",
  "ai.loadFailed": "Couldn’t tell whether a key is saved.",
  "ai.error.invalid_key":
    "Anthropic doesn’t recognize this key. Check that it’s complete and hasn’t expired.",
  "ai.error.no_workspace":
    "This key isn’t tied to a workspace. Create another one and choose a workspace under “Scope”.",
  "ai.error.no_access":
    "The key exists but isn’t allowed to use Claude. Check it on Anthropic’s page.",
  "ai.error.no_credit":
    "Claude rejected the request. The usual reason is a lack of credit in your Anthropic account.",
  "ai.error.spend_limit": "You’ve reached your Anthropic account’s spending limit.",
  "ai.error.busy": "Claude couldn’t reply right now. Try again in a while.",
  "ai.error.offline": "Couldn’t reach Anthropic. Check your internet connection.",
  "ai.error.server": "Retenia couldn’t complete the request. Try again.",
  "settings.title": "Settings",
  "settings.account": "Account",
  "settings.signedInAs": "Signed in as",
  "settings.signOut": "Sign out",
  "settings.signOut.error": "Couldn’t sign out. Try again.",
  "settings.scope": "Language, theme and text size are saved in this browser.",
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
