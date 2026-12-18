// Lógica del bot: recibe el texto del cliente y devuelve la respuesta.
// No depende de WhatsApp, así se puede probar con el simulador.
//
// Una respuesta es { texto, opciones?, boton?, alerta? }.
// - opciones: lista de { titulo, descripcion? }. El cliente elige tocando la opción en WhatsApp
//   o escribiendo su número (1, 2, 3...). server.js las muestra como botones o lista de WhatsApp.
// - alerta: aviso para el negocio (pedido nuevo o cliente que pide asesor).

const negocio = require('./negocio');
const catalogo = negocio.catalogo;

// Estado de cada conversación, por número de teléfono (en memoria).
const conversaciones = new Map();

const PALABRAS_MENU = ['menu', 'menú', 'hola', 'buenas', 'buenos dias', 'buenos días', 'buenas tardes', 'buenas noches', 'inicio', '0'];
const PALABRAS_VOLVER = ['volver', 'atras', 'atrás', 'regresar'];

function formatoPrecio(valor) {
  return '$' + String(Math.round(valor)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}
const textoPrecio = (p) => (p.precio == null ? 'Precio por confirmar' : formatoPrecio(p.precio));

// ---------- Pantallas ----------

function menuPrincipal() {
  return {
    texto:
      `¡Hola! 👋 Bienvenido a *${negocio.nombre}*, alimento para perros, gatos, cerdos, aves y más.\n\n` +
      '¿Qué necesitas? Toca una opción o escribe su número.\n' +
      'Escribe *menu* en cualquier momento para volver aquí.',
    opciones: [{ titulo: '🛒 Comprar' }, { titulo: '🕒 Horario y lugar' }, { titulo: '👤 Hablar con asesor' }],
  };
}

// Devuelve el nodo del catálogo según la ruta de índices (ruta vacía = categorías principales).
function nodoEn(ruta) {
  let hijos = catalogo;
  let nodo = null;
  for (const i of ruta) {
    nodo = hijos[i];
    hijos = nodo.hijos || [];
  }
  return { nodo, hijos };
}

// Opciones extra al final de cada lista del catálogo
function extrasNavegacion(conv) {
  const extras = [];
  if (conv.ruta.length === 0) {
    extras.push({ id: 'otro', titulo: '📝 Otro producto', descripcion: 'Escribe lo que buscas' });
  } else {
    extras.push({ id: 'volver', titulo: '⬅️ Volver' });
  }
  if (conv.carrito.length) extras.push({ id: 'finalizar', titulo: '✅ Finalizar pedido', descripcion: `Llevas ${conv.carrito.length} producto(s)` });
  return extras;
}

function pantallaCatalogo(conv) {
  const { nodo, hijos } = nodoEn(conv.ruta);
  const extras = extrasNavegacion(conv);
  conv.paso = 'catalogo';
  conv.extras = extras;
  const titulo = nodo ? `*${nodo.nombre}*\nElige una opción:` : '🛒 *¿Para qué animal es el alimento?*\nElige una categoría:';
  return {
    texto: titulo,
    boton: 'Ver opciones',
    opciones: [
      ...hijos.map((h) => ({ titulo: h.corto || h.nombre, descripcion: h.descripcion })),
      ...extras,
    ],
  };
}

function pantallaPresentaciones(conv) {
  const { nodo } = nodoEn(conv.ruta);
  conv.paso = 'presentacion';
  return {
    texto: `*${nodo.nombre}*${nodo.descripcion ? `\n${nodo.descripcion}` : ''}\n\n¿Qué presentación quieres?`,
    boton: 'Presentaciones',
    opciones: [
      ...nodo.presentaciones.map((p) => ({ titulo: p.nombre, descripcion: textoPrecio(p) })),
      { id: 'volver', titulo: '⬅️ Volver' },
    ],
  };
}

function textoCarrito(carrito) {
  let total = 0;
  let todosConPrecio = true;
  const lineas = carrito.map((item) => {
    if (item.libre) {
      todosConPrecio = false;
      return `• ${item.producto} (por confirmar)`;
    }
    if (item.precio == null) {
      todosConPrecio = false;
      return `• ${item.cantidad} x ${item.producto}${item.presentacion ? ` (${item.presentacion})` : ''}`;
    }
    total += item.precio * item.cantidad;
    return `• ${item.cantidad} x ${item.producto} (${item.presentacion}): ${formatoPrecio(item.precio * item.cantidad)}`;
  });
  let t = lineas.join('\n');
  if (todosConPrecio) t += `\n*Total: ${formatoPrecio(total)}*`;
  else if (total > 0) t += `\nSubtotal de lo que tiene precio: ${formatoPrecio(total)} (el resto te lo confirma un asesor)`;
  return t;
}

function pantallaCarrito(conv, encabezado) {
  conv.paso = 'carrito';
  return {
    texto: `${encabezado ? encabezado + '\n\n' : ''}🧺 *Tu pedido:*\n${textoCarrito(conv.carrito)}\n\n¿Qué quieres hacer?`,
    opciones: [{ titulo: '➕ Seguir comprando' }, { titulo: '✅ Finalizar pedido' }, { titulo: '🗑️ Vaciar pedido' }],
  };
}

const ayudaOpciones = (r) => ({ ...r, texto: 'No entendí tu respuesta 🙏 Toca una de las opciones o escribe su número.\n\n' + r.texto });

// Interpreta la respuesta del cliente a una lista de opciones: número, id de botón o el título.
function elegir(texto, opciones) {
  const n = parseInt(texto, 10);
  if (String(n) === texto && n >= 1 && n <= opciones.length) return n - 1;
  const limpio = (s) => s.toLowerCase().replace(/[^\p{L}\p{N} ]/gu, '').trim();
  const t = limpio(texto);
  return opciones.findIndex((o) => limpio(o.titulo) === t);
}

// ---------- Conversación ----------

function responder(telefono, mensaje) {
  const original = (mensaje || '').trim();
  const texto = original.toLowerCase();
  let conv = conversaciones.get(telefono);
  if (!conv) {
    conv = { paso: 'inicio', ruta: [], carrito: [], pedido: {} };
    conversaciones.set(telefono, conv);
  }

  if (PALABRAS_MENU.includes(texto) || conv.paso === 'inicio') {
    conv.paso = 'menu';
    return menuPrincipal();
  }
  if (['comprar', 'productos', 'catalogo', 'catálogo', 'pedido'].includes(texto) && conv.paso !== 'asesor') {
    conv.ruta = [];
    return pantallaCatalogo(conv);
  }

  switch (conv.paso) {
    case 'menu': {
      const i = elegir(texto, menuPrincipal().opciones);
      if (i === 0) {
        conv.ruta = [];
        return pantallaCatalogo(conv);
      }
      if (i === 1) {
        return {
          texto: `🕒 *Horario:* ${negocio.horarios}\n📍 *Dirección:* ${negocio.direccion}\n🚚 *Domicilios:* ${negocio.zonaDomicilios}\n\nEscribe *menu* para volver.`,
        };
      }
      if (i === 2) {
        conv.paso = 'asesor';
        return {
          texto: '👤 Listo, un asesor te escribirá pronto por este chat. Si quieres volver al menú automático, escribe *menu*.',
          alerta: { tipo: 'asesor', telefono },
        };
      }
      return ayudaOpciones(menuPrincipal());
    }

    case 'catalogo': {
      const { hijos } = nodoEn(conv.ruta);
      const pantalla = pantallaCatalogo(conv);
      if (PALABRAS_VOLVER.includes(texto)) {
        conv.ruta.pop();
        return pantallaCatalogo(conv);
      }
      const i = elegir(texto, pantalla.opciones);
      if (i < 0) return ayudaOpciones(pantalla);
      if (i >= hijos.length) {
        const extra = conv.extras[i - hijos.length].id;
        if (extra === 'volver') {
          conv.ruta.pop();
          return pantallaCatalogo(conv);
        }
        if (extra === 'finalizar') return pedirNombre(conv);
        if (extra === 'otro') {
          conv.paso = 'otro_producto';
          return { texto: '📝 Escribe qué producto buscas y la cantidad.\nEjemplo: *2 bultos de concentrado para ganado*' };
        }
      }
      conv.ruta.push(i);
      return hijos[i].hijos ? pantallaCatalogo(conv) : pantallaPresentaciones(conv);
    }

    case 'presentacion': {
      const { nodo } = nodoEn(conv.ruta);
      const pantalla = pantallaPresentaciones(conv);
      const i = elegir(texto, pantalla.opciones);
      if (PALABRAS_VOLVER.includes(texto) || i === nodo.presentaciones.length) {
        conv.ruta.pop();
        return pantallaCatalogo(conv);
      }
      if (i < 0) return ayudaOpciones(pantalla);
      conv.seleccion = { producto: nodo.nombre, presentacion: nodo.presentaciones[i].nombre, precio: nodo.presentaciones[i].precio };
      conv.paso = 'cantidad';
      return { texto: `¿Cuántas unidades de *${nodo.nombre} - ${conv.seleccion.presentacion}* quieres? Escribe solo el número.` };
    }

    case 'cantidad': {
      const cantidad = parseInt(texto, 10);
      if (!(cantidad > 0 && cantidad < 1000)) return { texto: 'Escribe la cantidad con un número, por ejemplo *2*.' };
      conv.carrito.push({ ...conv.seleccion, cantidad });
      conv.ruta.pop(); // al seguir comprando vuelve a la lista donde estaba
      return pantallaCarrito(conv, `✅ Agregado: ${cantidad} x ${conv.seleccion.producto} (${conv.seleccion.presentacion})`);
    }

    case 'otro_producto':
      conv.carrito.push({ producto: original, presentacion: '', precio: null, cantidad: 1, libre: true });
      return pantallaCarrito(conv, '✅ Lo anoté. Un asesor confirmará disponibilidad y precio.');

    case 'carrito': {
      const i = elegir(texto, pantallaCarrito(conv).opciones);
      if (i === 0) return pantallaCatalogo(conv);
      if (i === 1) return pedirNombre(conv);
      if (i === 2) {
        conv.carrito = [];
        conv.ruta = [];
        conv.paso = 'menu';
        return { ...menuPrincipal(), texto: '🗑️ Listo, vacié tu pedido.\n\n' + menuPrincipal().texto };
      }
      return ayudaOpciones(pantallaCarrito(conv));
    }

    case 'pedido_nombre':
      conv.pedido.nombre = original;
      conv.paso = 'pedido_direccion';
      return { texto: '¿A qué dirección lo enviamos? (Si lo recoges en el local, escribe *recojo*)' };

    case 'pedido_direccion': {
      conv.pedido.direccion = original;
      const pedido = { ...conv.pedido, productos: textoCarrito(conv.carrito) };
      conv.paso = 'menu';
      conv.pedido = {};
      conv.carrito = [];
      conv.ruta = [];
      return {
        texto:
          '✅ *¡Pedido recibido!*\n\n' +
          `${pedido.productos}\n\n• Nombre: ${pedido.nombre}\n• Dirección: ${pedido.direccion}\n\n` +
          'Un asesor te confirmará el valor total y la hora de entrega. ¡Gracias por comprar en El Molino! 🌽\n\nEscribe *menu* para volver.',
        alerta: { tipo: 'pedido', telefono, pedido },
      };
    }

    case 'asesor':
      // Mientras espera al asesor, el bot no responde para no interrumpir.
      return { texto: null };

    default:
      conv.paso = 'menu';
      return menuPrincipal();
  }
}

function pedirNombre(conv) {
  if (!conv.carrito.length) return pantallaCatalogo(conv);
  conv.paso = 'pedido_nombre';
  return { texto: `🧺 *Tu pedido:*\n${textoCarrito(conv.carrito)}\n\n¿A nombre de quién va el pedido?` };
}

// Versión en texto plano de una respuesta con opciones (para el simulador o si falla el envío interactivo).
function comoTexto(r) {
  if (!r.opciones) return r.texto;
  const lineas = r.opciones.map((o, i) => `${i + 1}. ${o.titulo}${o.descripcion ? ` - ${o.descripcion}` : ''}`);
  return `${r.texto}\n\n${lineas.join('\n')}`;
}

module.exports = { responder, comoTexto };
