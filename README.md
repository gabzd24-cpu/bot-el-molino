# Bot de WhatsApp de El Molino (versión básica)

## Qué hace
Cuando un cliente escribe, el bot responde con botones de WhatsApp:

1. **Comprar**: muestra el catálogo con listas para tocar (Perros, Gatos, Snacks, Cerdos, Pollos y gallinas, Granos y maíz).
   El cliente elige producto, presentación y cantidad; puede agregar varios productos, y al finalizar da su nombre y dirección.
   Si no encuentra algo, puede escribirlo en **Otro producto**.
2. **Horario y lugar**.
3. **Hablar con asesor**: el bot se calla y avisa al negocio.

El cliente puede tocar las opciones o escribir su número. Cada pedido o solicitud de asesor se envía como aviso al número `NUMERO_ASESOR`.
El cliente puede escribir **menu** en cualquier momento para volver al inicio.

## Archivos
- `catalogo.js`: productos, presentaciones y **precios**. Donde dice `precio: null` el bot muestra "Precio por confirmar".
- `negocio.js`: datos del negocio (horarios, dirección). **Lo que dice [PENDIENTE] hay que llenarlo.**
- `bot.js`: la lógica de la conversación.
- `simulador.js`: para probar el bot en la terminal sin WhatsApp.
- `server.js`: conecta el bot con WhatsApp Cloud API de Meta (botones y listas interactivas).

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
