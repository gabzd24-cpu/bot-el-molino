// Lógica del bot: recibe el texto del cliente y devuelve la respuesta.
// No depende de WhatsApp, así se puede probar con el simulador.

const negocio = require('./negocio');

// Estado de cada conversación, por número de teléfono (en memoria).
const conversaciones = new Map();

const MENU =
  `¡Hola! 👋 Bienvenido a *${negocio.nombre}*, alimento para perros, gatos, cerdos y ganado.\n\n` +
  'Responde con el número de lo que necesitas:\n' +
  '1️⃣ Ver productos y precios\n' +
  '2️⃣ Hacer un pedido\n' +
  '3️⃣ Horarios y dirección\n' +
  '4️⃣ Hablar con un asesor\n\n' +
  'Escribe *menu* en cualquier momento para volver aquí.';

function textoCatalogo() {
  let t = '📦 *Nuestros productos*\n';
  for (const cat of negocio.catalogo) {
    t += `\n*${cat.categoria}*\n`;
    for (const p of cat.productos) t += `• ${p.nombre}: ${p.precio}\n`;
  }
  return t + '\nPara pedir, responde *2*. Para volver, escribe *menu*.';
}

function responder(telefono, mensaje) {
  const texto = (mensaje || '').trim().toLowerCase();
  const conv = conversaciones.get(telefono) || { paso: 'inicio', pedido: {} };
  conversaciones.set(telefono, conv);

  if (['menu', 'menú', 'hola', 'buenas', 'inicio', '0'].includes(texto) || conv.paso === 'inicio') {
    conv.paso = 'menu';
    conv.pedido = {};
    return { texto: MENU };
  }

  switch (conv.paso) {
    case 'menu':
      if (texto === '1') return { texto: textoCatalogo() };
      if (texto === '2') {
        conv.paso = 'pedido_productos';
        return { texto: '🛒 Escribe qué productos y qué cantidad necesitas.\nEjemplo: *2 bultos de concentrado para cerdos y 1 de maíz molido*' };
      }
      if (texto === '3') {
        return { texto: `🕒 *Horarios:* ${negocio.horarios}\n📍 *Dirección:* ${negocio.direccion}\n🚚 *Domicilios:* ${negocio.zonaDomicilios}\n\nEscribe *menu* para volver.` };
      }
      if (texto === '4') {
        conv.paso = 'asesor';
        return {
          texto: '👤 Listo, un asesor te escribirá pronto por este chat. Si quieres volver al menú automático, escribe *menu*.',
          alerta: { tipo: 'asesor', telefono },
        };
      }
      return { texto: 'No entendí tu respuesta 🙏 Responde con un número del 1 al 4, o escribe *menu*.' };

    case 'pedido_productos':
      conv.pedido.productos = mensaje.trim();
      conv.paso = 'pedido_nombre';
      return { texto: '¿A nombre de quién va el pedido?' };

    case 'pedido_nombre':
      conv.pedido.nombre = mensaje.trim();
      conv.paso = 'pedido_direccion';
      return { texto: '¿A qué dirección lo enviamos? (Si lo recoges en el local, escribe *recojo*)' };

    case 'pedido_direccion': {
      conv.pedido.direccion = mensaje.trim();
      const p = conv.pedido;
      conv.paso = 'menu';
      conv.pedido = {};
      return {
        texto:
          '✅ *¡Pedido recibido!*\n\n' +
          `• Productos: ${p.productos}\n• Nombre: ${p.nombre}\n• Dirección: ${p.direccion}\n\n` +
          'Un asesor te confirmará el valor total y la hora de entrega. ¡Gracias por comprar en El Molino! 🌽\n\nEscribe *menu* para volver.',
        alerta: { tipo: 'pedido', telefono, pedido: p },
      };
    }

    case 'asesor':
      // Mientras espera al asesor, el bot no responde para no interrumpir.
      return { texto: null };

    default:
      conv.paso = 'menu';
      return { texto: MENU };
  }
}

module.exports = { responder };
