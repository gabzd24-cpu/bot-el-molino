// Datos del negocio. Edita este archivo para cambiar lo que responde el bot.
// Todo lo marcado como [PENDIENTE] hay que completarlo con datos reales.

module.exports = {
  nombre: 'El Molino',

  // Horarios de atención
  horarios: '[PENDIENTE: ej. Lunes a sábado de 7:00 a. m. a 6:00 p. m.]',

  // Dirección y zona de domicilios
  direccion: '[PENDIENTE: dirección del local]',
  zonaDomicilios: '[PENDIENTE: barrios o municipios donde se hacen entregas]',

  // Catálogo por categoría. Agrega productos y precios cuando los tengas.
  catalogo: [
    {
      categoria: 'Concentrados',
      productos: [
        { nombre: 'Concentrado para perros', precio: '[PENDIENTE]' },
        { nombre: 'Concentrado para gatos', precio: '[PENDIENTE]' },
        { nombre: 'Concentrado para cerdos', precio: '[PENDIENTE]' },
        { nombre: 'Concentrado para ganado', precio: '[PENDIENTE]' },
      ],
    },
    {
      categoria: 'Granos y maíz',
      productos: [
        { nombre: 'Maíz molido', precio: '[PENDIENTE]' },
        { nombre: 'Trillado blanco', precio: '[PENDIENTE]' },
        { nombre: 'Trillado amarillo', precio: '[PENDIENTE]' },
      ],
    },
    {
      categoria: 'Otros productos',
      productos: [{ nombre: '[PENDIENTE: completar catálogo]', precio: '[PENDIENTE]' }],
    },
  ],
};
