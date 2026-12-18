// Servidor que conecta el bot con WhatsApp Cloud API (Meta).
// Uso: copia .env.ejemplo a .env, llena los datos y ejecuta: node server.js
// Requiere Node.js 20 o superior. No necesita instalar paquetes.

const http = require('http');
const fs = require('fs');
const { responder, comoTexto } = require('./bot');

// Carga .env sin dependencias
if (fs.existsSync(__dirname + '/.env')) {
  for (const linea of fs.readFileSync(__dirname + '/.env', 'utf8').split('\n')) {
    const m = linea.match(/^\s*([A-Z_]+)\s*=\s*(.*)\s*$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2];
  }
}

const {
  WHATSAPP_TOKEN, // Token de acceso de Meta
  PHONE_NUMBER_ID, // ID del número de WhatsApp Business
  VERIFY_TOKEN, // Palabra secreta que tú inventas para verificar el webhook
  NUMERO_ASESOR, // (Opcional) número que recibe avisos de pedidos, ej. 573001234567
  GRAPH_VERSION = 'v23.0',
  PORT = 3000,
} = process.env;

const PRIVACIDAD = `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Política de privacidad - El Molino</title></head>
<body style="font-family:sans-serif;max-width:700px;margin:2em auto;padding:0 1em;line-height:1.5">
<h1>Política de privacidad del asistente de WhatsApp de El Molino</h1>
<p>El Molino usa un asistente automático en WhatsApp para atender consultas y recibir pedidos de alimento para animales.</p>
<h2>Qué datos recibimos</h2>
<p>Tu número de WhatsApp, los mensajes que nos escribes y, si haces un pedido, tu nombre, dirección y los productos que pides.</p>
<h2>Para qué los usamos</h2>
<p>Solo para responder tus mensajes, gestionar y entregar tus pedidos. No vendemos ni compartimos tus datos con terceros, salvo Meta (WhatsApp), que transporta los mensajes.</p>
<h2>Cuánto tiempo los guardamos</h2>
<p>Las conversaciones a medias se guardan temporalmente para continuar la atención. Los pedidos se conservan el tiempo necesario para entregarlos y llevar la contabilidad del negocio.</p>
<h2>Tus derechos</h2>
<p>Puedes pedir que consultemos, corrijamos o borremos tus datos escribiéndonos por este mismo WhatsApp, conforme a la Ley 1581 de 2012 de Colombia.</p>
</body></html>`;

async function llamarWhatsApp(cuerpo) {
  const res = await fetch(`https://graph.facebook.com/${GRAPH_VERSION}/${PHONE_NUMBER_ID}/messages`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${WHATSAPP_TOKEN}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ messaging_product: 'whatsapp', ...cuerpo }),
  });
  if (!res.ok) {
    console.error('Error al enviar a WhatsApp:', res.status, await res.text());
    return false;
  }
  console.log(`[envío] ${cuerpo.type} enviado a ...${String(cuerpo.to).slice(-4)}`);
  return true;
}

function enviarMensaje(para, texto) {
  return llamarWhatsApp({ to: para, type: 'text', text: { body: texto } });
}

// Recorta al largo máximo que permite WhatsApp (cuenta caracteres, no bytes)
const recortar = (s, max) => {
  const letras = Array.from(s || '');
  return letras.length <= max ? letras.join('') : letras.slice(0, max - 1).join('') + '…';
};
const largo = (s) => Array.from(s || '').length;

// Envía una respuesta del bot. Si trae opciones, usa botones (hasta 3) o una lista (hasta 10).
async function enviarRespuesta(para, r) {
  if (!r.texto) return;
  const ops = r.opciones;
  if (!ops || !ops.length || ops.length > 10) return enviarMensaje(para, comoTexto(r));

  const body = { text: recortar(r.texto, 1024) };
  let interactive;
  if (ops.length <= 3 && ops.every((o) => largo(o.titulo) <= 20 && !o.descripcion)) {
    interactive = {
      type: 'button',
      body,
      action: { buttons: ops.map((o, i) => ({ type: 'reply', reply: { id: String(i + 1), title: o.titulo } })) },
    };
  } else {
    interactive = {
      type: 'list',
      body,
      action: {
        button: recortar(r.boton || 'Ver opciones', 20),
        sections: [
          {
            rows: ops.map((o, i) => ({
              id: String(i + 1),
              title: recortar(o.titulo, 24),
              ...(o.descripcion ? { description: recortar(o.descripcion, 72) } : {}),
            })),
          },
        ],
      },
    };
  }
  const ok = await llamarWhatsApp({ to: para, type: 'interactive', interactive });
  // Si WhatsApp rechaza el mensaje interactivo, se manda como texto con números
  if (!ok) await enviarMensaje(para, comoTexto(r));
}

async function procesar(body) {
  const valor = body?.entry?.[0]?.changes?.[0]?.value;
  const msg = valor?.messages?.[0];
  if (!msg) {
    // Puede ser un aviso de estado (entregado, leído, fallido).
    const st = valor?.statuses?.[0];
    if (st) console.log(`[webhook] estado: ${st.status}`, st.errors ? JSON.stringify(st.errors) : '');
    else console.log('[webhook] aviso sin mensaje:', JSON.stringify(body).slice(0, 500));
    return;
  }
  console.log(`[webhook] mensaje de ...${String(msg.from).slice(-4)} tipo ${msg.type}`);

  const de = msg.from;
  let texto = '';
  if (msg.type === 'text') texto = msg.text.body;
  // Cuando el cliente toca un botón o una opción de lista, llega el número de la opción
  else if (msg.type === 'interactive') texto = msg.interactive?.button_reply?.id || msg.interactive?.list_reply?.id || '';
  else if (msg.type === 'button') texto = msg.button?.text || '';
  const r = responder(de, texto || 'menu');
  await enviarRespuesta(de, r);

  if (r.alerta && NUMERO_ASESOR) {
    const aviso =
      r.alerta.tipo === 'pedido'
        ? `🛒 Nuevo pedido de +${de}\n${r.alerta.pedido.productos}\nNombre: ${r.alerta.pedido.nombre}\nDirección: ${r.alerta.pedido.direccion}`
        : `👤 El cliente +${de} pidió hablar con un asesor.`;
    await enviarMensaje(NUMERO_ASESOR, aviso);
  }
}

http
  .createServer((req, res) => {
    const url = new URL(req.url, 'http://localhost');
    if (url.pathname === '/webhook') console.log(`[webhook] ${req.method} recibido`);
    // Página de inicio: sirve para comprobar que el bot está en línea
    if (url.pathname === '/') return res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' }).end('Bot de El Molino en línea ✅');
    // Política de privacidad (Meta pide una dirección para poder publicar la app)
    if (url.pathname === '/privacidad') {
      return res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }).end(PRIVACIDAD);
    }
    if (url.pathname !== '/webhook') return res.writeHead(404).end();

    // Verificación del webhook (Meta la hace una sola vez al configurarlo)
    if (req.method === 'GET') {
      const ok = url.searchParams.get('hub.mode') === 'subscribe' && url.searchParams.get('hub.verify_token') === VERIFY_TOKEN;
      return ok ? res.writeHead(200).end(url.searchParams.get('hub.challenge')) : res.writeHead(403).end();
    }

    // Mensajes entrantes
    if (req.method === 'POST') {
      let datos = '';
      req.on('data', (c) => (datos += c));
      req.on('end', () => {
        res.writeHead(200).end(); // Meta exige responder rápido
        try {
          procesar(JSON.parse(datos)).catch((e) => console.error(e));
        } catch (e) {
          console.error('Mensaje inválido', e);
        }
      });
      return;
    }
    res.writeHead(405).end();
  })
  .listen(PORT, () => console.log(`Bot de El Molino escuchando en el puerto ${PORT}`));
