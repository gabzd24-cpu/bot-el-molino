# Bot de WhatsApp de El Molino (versión básica)

## Qué hace
Cuando un cliente escribe, el bot responde con un menú:

1. **Ver productos y precios**: muestra el catálogo por categorías.
2. **Hacer un pedido**: pregunta productos y cantidades, nombre y dirección, y confirma.
3. **Horarios y dirección**.
4. **Hablar con un asesor**: el bot se calla y avisa al negocio.

Cada pedido o solicitud de asesor se envía como aviso al número `NUMERO_ASESOR`.
El cliente puede escribir **menu** en cualquier momento para volver al inicio.

## Archivos
- `negocio.js`: datos del negocio (catálogo, precios, horarios). **Lo que dice [PENDIENTE] hay que llenarlo.**
- `bot.js`: la lógica de la conversación.
- `simulador.js`: para probar el bot en la terminal sin WhatsApp.
- `server.js`: conecta el bot con WhatsApp Cloud API de Meta.

## Probar sin WhatsApp
Con Node.js 20 o superior instalado:
```
node simulador.js
```

## Conectarlo a WhatsApp (cuando tengas la cuenta)
1. Crear una cuenta en Meta Business (business.facebook.com) y una app en developers.facebook.com con el producto **WhatsApp**.
2. Registrar un número que **no** esté activo en la app normal de WhatsApp ni en WhatsApp Business.
3. Copiar `.env.ejemplo` a `.env` y pegar el token y el ID del número.
4. Subir el código a un servidor con HTTPS (por ejemplo Render, Railway o un VPS) y ejecutar `node server.js`.
5. En Meta, configurar el webhook con la URL `https://TU-SERVIDOR/webhook`, el mismo `VERIFY_TOKEN` del `.env`, y suscribirse a `messages`.

## Limitaciones de esta versión
- Las conversaciones se guardan en memoria: si el servidor se reinicia, se pierden las que estaban a medias.
- Los pedidos no se guardan en una base de datos ni en una hoja de cálculo; solo llegan como aviso por WhatsApp.
