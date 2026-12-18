// Simulador: prueba el bot en la terminal, sin WhatsApp.
// Uso: node simulador.js

const readline = require('readline');
const { responder, comoTexto } = require('./bot');

const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
console.log('Simulador del bot de El Molino. Escribe como si fueras un cliente (Ctrl+C para salir).\n');

rl.setPrompt('Cliente> ');
rl.prompt();
rl.on('line', (linea) => {
  const r = responder('simulador', linea);
  if (r.texto) console.log(`\nBot> ${comoTexto(r)}\n`);
  if (r.alerta) console.log(`[Aviso para el negocio] ${JSON.stringify(r.alerta)}\n`);
  rl.prompt();
});
