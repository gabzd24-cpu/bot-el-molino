// Servidor que conecta el bot con WhatsApp Cloud API (Meta).
// Uso: copia .env.ejemplo a .env, llena los datos y ejecuta: node server.js
// Requiere Node.js 20 o superior. No necesita instalar paquetes.

const http = require('http');
const fs = require('fs');
const { responder } = require('./bot');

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

async function enviarMensaje(para, texto) {
  const res = await fetch(`https://graph.facebook.com/${GRAPH_VERSION}/${PHONE_NUMBER_ID}/messages`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${WHATSAPP_TOKEN}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ messaging_product: 'whatsapp', to: para, type: 'text', text: { body: texto } }),
  });
  if (!res.ok) console.error('Error al enviar a WhatsApp:', res.status, await res.text());
}

async function procesar(body) {
  const valor = body?.entry?.[0]?.changes?.[0]?.value;
  const msg = valor?.messages?.[0];
  if (!msg) return; // Puede ser un aviso de estado (entregado, leído), se ignora.

  const de = msg.from;
  const texto = msg.type === 'text' ? msg.text.body : '';
  const r = responder(de, texto || 'menu');
  if (r.texto) await enviarMensaje(de, r.texto);

  if (r.alerta && NUMERO_ASESOR) {
    const aviso =
      r.alerta.tipo === 'pedido'
        ? `🛒 Nuevo pedido de +${de}\nProductos: ${r.alerta.pedido.productos}\nNombre: ${r.alerta.pedido.nombre}\nDirección: ${r.alerta.pedido.direccion}`
        : `👤 El cliente +${de} pidió hablar con un asesor.`;
    await enviarMensaje(NUMERO_ASESOR, aviso);
  }
}

http
  .createServer((req, res) => {
    const url = new URL(req.url, 'http://localhost');
    // Página de inicio: sirve para comprobar que el bot está en línea
    if (url.pathname === '/') return res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' }).end('Bot de El Molino en línea ✅');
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
