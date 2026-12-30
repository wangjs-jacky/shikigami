// The site in Spanish. words.ts comes first: change it there, then here.
import { doc, GH, type zh } from "./words.ts";

export const es: typeof zh = {
  lang: "es", name: "Español", root: "../", path: "es/",
  title: "Shikigami: un secretario con IA que responde y trabaja desde tus cuentas",
  description: "Shikigami es un secretario con IA, de código abierto, que funciona en tu propio ordenador. Responde en Lark (Feishu), WeChat y otros chats desde tus cuentas, sigue con tu trabajo en Claude Code o Codex y solo pregunta cuando tienes que decidir.",
  brand: "Shikigami", docs: "Guías", docsUrl: `${GH}#readme`, skip: "Ir al contenido",
  you: "Estás tú", on: "Shikigami de guardia",
  h1: "Tú te vas<br>Shikigami sigue", lead: "Shikigami es tu secretario con IA. Responde en Lark y WeChat desde tus propias cuentas, sigue con tu trabajo y solo pregunta cuando tienes que decidir. Slack, DingTalk, Telegram y WhatsApp también se conectan, a prueba.",
  whileH: "Mientras estabas en una reunión", whileNote: "Ilustración",
  whiles: [["Hugo: ¿por qué el acceso da un 500?", "Le preguntó: era el entorno equivocado", "Respondido"], ["Alba: el token ahora dura 30 minutos", "Código adaptado, las pruebas pasan", "Hecho"], ["La versión nueva está lista para producción", "El impacto y la vuelta atrás están escritos", "Decides tú"]],
  copy: "Copiar", copied: "Copiado", installCta: "Cómo se instala", foxLabel: "Plegar otra vez el zorro de papel",
  preview: "Versión preliminar, licencia MIT. Para responder hace falta un ordenador que no entre en reposo. En un Mac hace más cosas; Linux y Windows están a prueba.",

  askH2: "Lo que decides tú<br>es un clic", askP: "Lo que no puede seguir sin ti baja desde lo alto de la pantalla, estés en la ventana que estés. Lo pequeño es un clic. Lo grande lo lees entero y aceptas dos veces.",
  askSmall: "Es una demostración en esta página, pruébala. También puedes responder en el iPhone. Al salir de la app, la Dynamic Island conserva el número; mantenla pulsada para ver quién espera. La app de iPhone está en TestFlight y aún no en la App Store.",
  isle: {
    wait: "{n} esperan tu decisión", more: "{n} más", act: "quiere hacer algo", no: "Rechazar", yes: "Aceptar", dots: "Aceptar…", back: "Volver", agreed: "Aceptado. La sesión sigue", refused: "La sesión no lo hará", done: "Todo resuelto", again: "Verlo otra vez",
    asks: [
      { from: "Script de pagos", ago: "ahora", text: "Reiniciar una vez el entorno de pruebas. Tarda un minuto; producción no se toca." },
      { from: "Publicar Starmap", ago: "hace 6 min", text: "Publicar Starmap v1.8.2 en producción.\nSe reinician dos servicios, unos 10 segundos cada uno. Las peticiones se reintentan solas.\nPara deshacerlo: volver a v1.8.1, alrededor de 1 minuto.", big: true },
    ],
  },

  tabs: "Cambiar de imagen", made: "La app real, con datos inventados",

  dailyH: "Qué se hizo hoy<br>y qué falta", dailyP: "Un informe cada día: con quién, sobre qué y cómo acabó. Lo que queda abierto va aparte, con la persona a la que espera.",
  daily: ["Informe diario", "Entre manos", "Resumen del año"],
  dailyAlt: ["Informe diario: el nuevo acceso está en marcha; un pago espera al proveedor", "Entre manos: tres asuntos abiertos, a quién esperan y qué viene después", "Una página del resumen del año: 87 asuntos con 23 personas"],

  peopleH: "Aprende<br>quién es quién", peopleP: "Quién responde ante quién, quién lleva cada cosa y cómo llamas a cada uno. Lo aprende de los chats que le dejas leer, y se corrige con un clic. Si alguien dice que está de vacaciones, las sesiones no le escriben esos días.",
  peopleTabs: ["Personas", "La misma pregunta"],
  peopleAlt: "La página Personas: a la izquierda un gráfico, a la derecha la ficha de Elena Vidal con su cargo, su equipo, ante quién responde y qué lleva",
  sameAsk: "Todos preguntan por la exportación", note: "Ilustración",
  people: [["Jefe", "La API está lista. Falta corregir un error de paginación y hasta entonces no la publicamos."], ["Colega", "la api ya está, la paginación no. no la conectes aún"], ["Equipo", "La paginación aún falla. Espera un poco, así no lo haces dos veces"]],

  leaveH: "Te vas de viaje<br>y todo sigue", leaveP: "Envíate una frase: hasta cuándo y quién decide qué. La aceptas y ya vale. Lo que queda abierto va a una nota de traspaso, que tus colegas reciben solo cuando pulsas enviar.",
  leaveTabs: ["Durante", "A la vuelta"], leaveSay: "Estoy de vacaciones hasta el 5 de enero, lo de Starmap a Andrés, los pagos me esperan", leaveTo: "Mensaje para ti",
  leaves: [["¿50 o 100 filas por página en la exportación?", "Preguntó a Andrés y lo cambió a 50", "Hecho"], ["Error de acceso en el entorno de pruebas", "Arreglado, con una nota para deshacerlo", "Hecho"], ["Faltan 3 pagos por añadir", "Dijiste que esto te esperaba", "Para ti"]],
  leaveAlt: "Mientras no estabas: Andrés Lozano decidió tres cosas por ti, y la que no ha empezado aún se puede cambiar a no",
  leaveSmall: "Nadie más puede aceptar producción, gastos, borrados ni lo que no se puede deshacer: eso te espera. Lo demás te llega una vez al día, a las 10:00.",

  coverH: "Una línea lo deja<br>Otra lo recupera", coverP: "En Lark, envíatelo a ti. Para otras apps de chat, elige en la app del Mac. Prueba las líneas de abajo y mira el cielo.",
  selfChat: "Mensaje para ti", demo: "Demostración en esta página. No se envía nada",
  say1: "Shikigami cubrir Hugo", say2: "Shikigami cubrir grupo Accesos", say3: "Shikigami estado", say4: "Shikigami retomar",
  js: {
    hello: "En espera, sin respuestas automáticas", confirm: "¿Cubrir «{x}»?", yes: "✅ Confirmar", no: "❌ Cancelar", cancelled: "Cancelado, nada ha cambiado", covering: "Ahora responde en «{x}»",
    already: "«{x}» ya está cubierto", one: "Hugo", two: "Accesos", status: "Responde en: {x}", idle: "En espera, sin respuestas automáticas", back: "Todo vuelve a ti. Ya no se responde", sep: ", ",
  },

  nightH: "Pregunta si hace falta<br>Calla si no", nightP: "El acceso da un 500 y falta el ID de la petición, así que lo pide. Hugo ve que era el entorno equivocado, y ya no dice nada más.",
  chatName: "Hugo", chatNote: "Responde desde tu cuenta",
  m1: "El acceso vuelve a dar un 500", m2: "¿Me pasas el request ID?", m3: "Ya está, era el entorno equivocado", m4: "No hace falta responder",

  sessionH: "Alguien contesta<br>La sesión sigue", sessionP: "Sigues programando en Claude Code o Codex. Si una sesión preguntó en un grupo, la respuesta la despierta y continúa con su contexto. Puedes entrar en cualquier momento.",
  sideChat: "Lark", sideSession: "Sesión", sessionNote: "Con Rex, las sesiones se abren en sus pestañas. Si cierras una, se vuelve a abrir con la misma conversación.",
  termName: "nuevo acceso", c0: "Accesos", c1: "¿Cambió la duración del token?", c2: "ahora son 30 minutos",
  s1: "Alba contestó: ahora son 30 minutos", s2: "La renovación del token está cambiada y las pruebas pasan. ¿Lo digo en el grupo?", me: "Tú", s3: "A Alba se lo digo yo. Sigue con la documentación", s4: "De acuerdo, no envío nada al grupo",

  holdH: "Si tiene vuelta atrás<br>lo hace",
  hold: [
    ["Vía libre", "Viene desactivada. Con ella, las sesiones hacen lo que se puede deshacer, producción incluida. Antes anotan cómo deshacer cada paso, y recibes un resumen a las 9:00 y a las 21:00."],
    ["Lo que no se deshace", "Borrar datos, gastar dinero o anular claves te espera. La sesión juzga qué se puede deshacer; Shikigami no puede comprobarlo."],
    ["Si escribes tú", "Escribe en un chat y allí calla cinco minutos. Pulsa Pausar para quedarte con el chat."],
    ["Mira antes qué dice", "Activa Prueba. Escribe borradores y no envía ninguno."],
  ],

  dawnH: "Buenos días<br>Todo tuyo", dawnP: "Envía «Shikigami retomar». Deja de responder en todos los chats y recibes un resumen del traspaso.",

  getH: "Ponlo en tu ordenador", getP: "Un solo programa, y no trae ningún modelo. Las respuestas y el código los escriben las herramientas de IA que ya tienes. Las versiones nuevas se instalan solas.",
  brew: "Con Homebrew", brewNote: "En un Mac instala el comando y la app: abre Shikigami y pulsa Empezar. En Linux ejecuta brew install leeguooooo/tap/shikigami y después shikigami oncall install.",
  unix: "macOS / Linux sin Homebrew", win: "Windows x64, en PowerShell",
  first: "Primero, un solo chat",
  steps: [
    "En un Mac, abre Shikigami y pulsa Empezar. Puedes instalar también los programas recomendados. Luego elige tu app de chat, tu IA y los chats que debe responder.",
    `Al principio escribe borradores y no envía ninguno. Cuando te guste lo que lees, desactiva Prueba. Sin la app, sigue la <a href="${doc("oncall.md")}">guía de guardia (en inglés)</a>.`,
    "Empieza con un chat de prueba. Pide a alguien que pregunte algo, deja que responda y escribe una línea: se aparta.",
  ],

  connectH: "Conecta la app<br>que ya usas", connectP: "Lark, WeChat, DingTalk, Slack, Telegram o WhatsApp: con una basta para empezar, y no tiene que ser Lark. Responder, decidir y el informe diario funcionan con cualquiera.",
  connect: [
    ["La ventana te guía", "Conecta en Ajustes, Apps de chat. En WeChat, ábrelo e inicia sesión. En WhatsApp, escanea un código. Telegram y Slack te llevan paso a paso."],
    ["Primero, borradores", "Una conexión nueva solo escribe borradores y no envía ninguno. Cuando te guste lo que lees, deja que responda de verdad."],
    ["Se ve cuál se cayó", "Si una app se queda sin sesión, el icono de la barra de menús dice cuál, con un botón para entrar otra vez."],
  ],

  appTabs: ["Resumen", "Apps de chat", "Herramientas"],
  appAlts: ["Página Resumen de la app del Mac: cubre 6 chats y varias cosas esperan una decisión", "Ajustes: la lista de apps de chat con Lark, WeChat, DingTalk, Slack, Telegram y WhatsApp, y Conectar junto a las que faltan", "La página Herramientas: navegar, usar un móvil, correo y memoria, y si cada una está instalada"],
  more: [
    ["Lo que conviene tener", "Al abrirlo por primera vez, Shikigami muestra lo que falta, como una IA que redacte. Marca lo que quieras; cada programa viene de su propio autor."],
    ["Dale herramientas", "Buscar en el correo, usar webs, manejar un móvil: instala las que quieras en Herramientas."],
    ["En tu idioma", "Español, inglés, chino o japonés. Dos clics al pie de la barra lateral."],
  ],

  appH: "Todo se maneja desde la barra de menús", appP: "Abre la ventana y verás quién está cubierto y qué espera tu decisión. Necesita macOS 13 y se actualiza sola. También se responde sin la app.",

  whereH: "Dónde funciona", whereHead: ["App", "Qué hace allí", "¿Probado con una cuenta real?"],
  where: [
    ["Lark / Feishu", "Responde en chats directos y grupos, acepta tareas y despierta una sesión cuando alguien contesta. De estos chats aprende quién lleva cada cosa", "Sí"],
    ["WeChat", "Responde en los chats que elijas y despierta una sesión cuando alguien contesta. Necesita un Mac y, al principio, un código de activación que aprueba una persona en 1 a 24 horas. Usa tu cuenta personal, y WeChat puede restringirla", "El envío y el aviso de respuestas en un chat. Nadie lo ha usado aún sin Lark en un Mac real"],
    ["DingTalk", "A prueba. Responde en chats directos y en los grupos que elijas; al principio solo escribe borradores, hasta que le dejes enviar. Acepta pendientes como tareas", "Responder, no. Un usuario ha probado a enviar y recibir"],
    ["Slack", "A prueba, se conecta en la app del Mac. Responde en chats directos y cuando te mencionan en un canal; al principio solo escribe borradores, hasta que le dejes enviar. Despierta una sesión cuando alguien contesta", "Todavía no. Cuéntanos cómo te va"],
    ["Telegram", "A prueba, se conecta en la app del Mac escaneando un código. Responde en chats directos y, en los grupos que elijas, a lo que te menciona o te contesta; al principio solo escribe borradores, hasta que le dejes enviar. Despierta una sesión cuando alguien contesta. Sus condiciones limitan el uso de los datos con IA, y puede restringir tu cuenta", "Todavía no. Cuéntanos cómo te va"],
    ["WhatsApp", "A prueba, se conecta en la app del Mac escaneando un código, desde macOS 15. Responde en chats directos y en los grupos que elijas; al principio solo escribe borradores, hasta que le dejes enviar. Despierta una sesión cuando alguien contesta. WhatsApp no permite programas no oficiales y puede restringir tu cuenta", "Todavía no. Cuéntanos cómo te va"],
    ["Douyin", "Muestra los comentarios nuevos en la app del Mac con una respuesta preparada. Se envía cuando pulsas", "Leer comentarios, sí; enviar, no"],
    ["Correo", "Despierta una sesión cuando llega una respuesta. En la app del Mac, la IA puede revisar tu bandeja", "Solo la lectura"],
    ["X", "Despierta una sesión con una respuesta pública y recibe mensajes privados", "Solo la lectura pública"],
  ],
  whereMore: `<a href="${doc("platforms.md")}">Cómo conectar cada una (en inglés)</a>`,
  deviceHead: ["Ordenador o móvil", "Qué tienes", "Cómo está"],
  device: [
    ["Mac", "Todo. La app necesita macOS 13", "En uso diario"],
    ["Linux", "A prueba, sin app, con comandos. Lark, Slack, Telegram y DingTalk, pero no WeChat", "Pruebas automáticas de instalación, reinicio y actualización; no durante días en un ordenador de verdad"],
    ["Windows x64", "A prueba. Lark, Slack, Telegram y DingTalk, pero no WeChat ni WhatsApp. La app solo muestra y no cambia nada, y las respuestas aún no despiertan sesiones", "Probado con un Lark inventado, no en el ordenador de nadie"],
    ["iPhone", "Activa y detiene las respuestas, recoge tus decisiones y muestra el informe diario. Se empareja con tu Mac", "En TestFlight, no en la App Store"],
  ],

  askH: "Preguntas",
  faq: [
    ["¿Qué es Shikigami?", "Shikigami es tu secretario con IA: un programa de código abierto que funciona en tu propio ordenador. Responde en Lark (Feishu), WeChat y otros chats desde tu cuenta. Si hay que investigar o arreglar algo, lo hace una sesión de Claude Code o Codex, y lo que tienes que decidir te lo pregunta antes. Escribe en un chat y allí calla cinco minutos, o pulsa Pausar para quedarte con el chat."],
    ["¿En qué se diferencia de un bot de Lark?", "Responde desde la cuenta con la que ya has entrado. No hay que añadir un bot al grupo. Al conectar se crea una app de Lark que solo usas tú: aceptas dos veces en el navegador. La gente te escribe donde siempre."],
    ["¿Funciona sin Lark?", "Sí. Con WeChat, DingTalk, Slack, Telegram o WhatsApp basta para responder, decidir, recibir el informe diario, pausar y reanudar, y puedes añadir Lark después sin perder nada. Quién lleva cada cosa solo se aprende solo en los chats de Lark; sin Lark, díselo a una sesión y lo recuerda. Es nuevo, y nadie lo ha usado aún en un Mac real sin Lark."],
    ["¿Se han probado DingTalk, Slack, Telegram y WhatsApp?", "La guardia aún no ha funcionado con una cuenta real en ninguna de las cuatro, por eso figuran a prueba. Al conectar solo escribe borradores. Si pruebas alguna, cuéntanos en GitHub cómo te fue, sin nombres ni mensajes."],
    ["¿Hay app para el móvil?", "Hay una para iPhone. Activa y detiene las respuestas, recoge tus decisiones y muestra el informe diario. Está en TestFlight y aún no en la App Store. El móvil habla con tu Mac, así que el Mac tiene que estar encendido."],
    ["¿Recoge datos de uso?", "Solo un recuento anónimo, para saber cuántos ordenadores lo usan. Cada uno informa una vez al día como mucho: versión, sistema y chip, idioma, qué tipos de apps de chat están conectadas, si la guardia está activa, la semana en que se instaló y si es la primera vez esta semana y este mes. No lleva ningún identificador, cuenta, nombre ni mensaje. El servidor deduce el país de la dirección de red y no guarda la dirección. Antes de enviar nada te lo explica, puedes desactivarlo en Ajustes cuando quieras, o impedirlo del todo con DO_NOT_TRACK=1. Los detalles están en la <a href=\"https://shikigami.leeguoo.com/en/privacy/\">política de privacidad</a>."],
    ["¿Puede decir algo equivocado?", "Tú eliges en qué chats responde. Puede dejar un mensaje sin responder, y se detiene cuando no sabe seguir o no puede saber si una respuesta llegó. Para ir con cuidado, empieza con Prueba: escribe borradores y no envía nada."],
    ["¿Saben los demás que lo escribió una IA?", "Lo decides tú. Normalmente no lleva marca, salvo cuando estás de vacaciones, y puedes poner una delante de cada mensaje. Si alguien pregunta en serio si es una IA, no lo niega y te deja la respuesta a ti."],
    ["¿Cómo conoce a mis colegas?", "Cuando activas el aprendizaje, lee tus chats de Lark para saber quién lleva cada cosa y cómo llamas a cada uno. En WeChat solo lee a las personas que nombres. Lo aprendido se queda en ese Mac. Puedes corregirlo o hacer que lo olvide todo."],
    ["¿Anota lo que acuerdo en un chat?", "Sí, cuando activas «Buscar fechas en los mensajes». Con Lark, las citas van a un calendario que solo ves tú. Se mueven si cambia la hora, desaparecen si se cancelan y te avisa si coinciden con otra. No invita a nadie. Sin Lark van al calendario de tu Mac."],
    ["¿Muchas sesiones abiertas gastan memoria?", "Puedes activar «Guardar las sesiones que solo esperan». Una sesión de Claude en Rex que lleva una hora parada se cierra, y se abre con la misma conversación cuando llega un mensaje. Es nuevo, y nadie lo ha tenido activado aún un día entero."],
    ["¿Adónde van mis mensajes?", "Shikigami funciona en tu ordenador y no tiene modelo propio. Para escribir una respuesta o un informe, o para aprender, pasa el texto a la herramienta de IA que instalaste, y esta lo envía a su proveedor."],
    ["¿Cuánto cuesta?", "Shikigami es gratis, con licencia MIT. Claude Code, Codex y las demás herramientas necesitan tu propia cuenta, con sus precios."],
    ["¿Qué ordenador necesito?", "Uno que no entre en reposo y siempre tenga conexión. En un Mac hace más cosas, y WeChat solo funciona allí. Linux y Windows están a prueba y se manejan sobre todo con comandos."],
    ["¿Tengo que actualizarlo?", "No. Shikigami y la app del Mac buscan una versión nueva cada hora más o menos y la instalan cuando no se está escribiendo ni enviando nada. Los chats cubiertos no cambian. Puedes desactivarlo."],
    ["¿Pueden restringir mi cuenta?", "WeChat, WhatsApp y Telegram pueden hacerlo. WeChat no ofrece este uso, WhatsApp no permite programas no oficiales y las condiciones de Telegram limitan el uso de sus datos con IA. Empieza con un chat que puedas vigilar."],
  ],

  foot: [["GitHub", GH], ["Guía de guardia (en inglés)", doc("oncall.md")], ["Configuración (en inglés)", doc("configuration.md")], ["Versiones", `${GH}/releases`], ["Privacidad", "https://shikigami.leeguoo.com/en/privacy/"], ["Colaborar", `${GH}/blob/main/CONTRIBUTING.md`]],
  bye: "Los mensajes salen con tu nombre. Empieza con un chat.",
};
