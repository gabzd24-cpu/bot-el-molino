// Catálogo de productos de El Molino.
//
// Cómo está organizado:
//   categoría (Perros, Gatos, ...) -> a veces una subcategoría (marca o etapa) -> producto -> presentaciones.
// Cada presentación tiene su precio en pesos. Mientras diga `precio: null`, el bot muestra "Precio por confirmar".
// Para poner un precio, cambia null por el número sin puntos ni signo, por ejemplo: precio: 45000
//
// Límites de WhatsApp: máximo 10 opciones por lista; el nombre corto (`corto`) máximo 24 letras.

// Atajos para no repetir tanto texto
const pres = (...nombres) => nombres.map((nombre) => ({ nombre, precio: null }));
const prod = (nombre, corto, descripcion, presentaciones) => ({ nombre, corto, descripcion, presentaciones });
const BULTO_40 = () => pres('Bulto 40 kg');

module.exports = [
  {
    nombre: 'Perros',
    corto: '🐶 Perros',
    descripcion: 'Ringo, Nutriss, Vitality',
    hijos: [
      {
        nombre: 'Ringo',
        corto: 'Ringo',
        descripcion: 'Original y +Pro, adultos y cachorros',
        hijos: [
          prod('Ringo Original Adultos', 'Ringo Original Adultos', '24% proteína. Energía y vitalidad',
            pres('Bolsa 500 g', 'Bolsa 1 kg', 'Bolsa 2 kg', 'Bolsa 4 kg', 'Bulto 20 kg', 'Bulto 30 kg')),
          prod('Ringo Original Cachorros', 'Ringo Original Cachorros', '28% proteína. Adecuado crecimiento',
            pres('Bolsa 500 g', 'Bolsa 1 kg', 'Bolsa 2 kg', 'Bulto 15 kg', 'Bulto 30 kg')),
          prod('Ringo +Pro Adultos', 'Ringo +Pro Adultos', '24% proteína. Digestión avanzada',
            pres('Bolsa 500 g', 'Bolsa 1 kg', 'Bolsa 2 kg', 'Bolsa 4 kg', 'Bulto 20 kg', 'Bulto 30 kg')),
          prod('Ringo +Pro Cachorros', 'Ringo +Pro Cachorros', '28% proteína. Digestión avanzada, 360 Defense',
            pres('Bolsa 500 g', 'Bolsa 1 kg', 'Bolsa 2 kg', 'Bulto 15 kg', 'Bulto 30 kg')),
        ],
      },
      {
        nombre: 'Nutriss',
        corto: 'Nutriss',
        descripcion: 'Sabores carne, pollo y leche',
        hijos: [
          prod('Nutriss Adultos Carne y Vegetales', 'Nutriss Adultos Carne', '24% proteína, 14 vitaminas',
            pres('Bolsa 500 g', 'Bolsa 1 kg', 'Bolsa 2 kg', 'Bulto 20 kg', 'Bulto 30 kg')),
          prod('Nutriss Adultos Pollo y Vegetales', 'Nutriss Adultos Pollo', '24% proteína, 14 vitaminas',
            pres('Bolsa 500 g', 'Bolsa 1 kg', 'Bolsa 2 kg', 'Bulto 20 kg', 'Bulto 30 kg')),
          prod('Nutriss Cachorros Leche', 'Nutriss Cachorros Leche', '28% proteína, con DHA',
            pres('Bolsa 500 g', 'Bolsa 1 kg', 'Bolsa 2 kg', 'Bulto 15 kg', 'Bulto 30 kg')),
        ],
      },
      {
        nombre: 'Nutriss al Natural',
        corto: 'Nutriss al Natural',
        descripcion: 'Con trozos reales de pollo, fruta y verdura',
        hijos: [
          prod('Nutriss al Natural Cachorros Pollo', 'Natural Cachorros Pollo', '28% proteína',
            pres('Bolsa 1 kg', 'Bolsa 2 kg', 'Bulto 15 kg')),
          prod('Nutriss al Natural Adultos Pollo', 'Natural Adultos Pollo', '24% proteína',
            pres('Bolsa 1 kg', 'Bolsa 2 kg', 'Bulto 20 kg')),
          prod('Nutriss al Natural Senior Pollo', 'Natural Senior Pollo', '26% proteína, perros mayores',
            pres('Bolsa 2 kg')),
        ],
      },
      prod('Vitality Adultos Grain Free', 'Vitality Adultos', 'Súper premium, libre de granos. 24% proteína',
        pres('Bolsa 1 kg', 'Bolsa 2 kg', 'Bulto 10 kg', 'Bulto 20 kg')),
    ],
  },
  {
    nombre: 'Gatos',
    corto: '🐱 Gatos',
    descripcion: 'Mirringo y arena para gatos',
    hijos: [
      prod('Mirringo Original Adultos', 'Mirringo Original', '30% proteína',
        pres('Bolsa 500 g', 'Bolsa 1 kg', 'Bulto 8 kg', 'Bulto 15 kg')),
      prod('Mirringo Gaticos', 'Mirringo Gaticos', '32% proteína, para gatitos',
        pres('Bolsa 500 g', 'Bolsa 1 kg')),
      prod('Mirringo +Pro Adultos', 'Mirringo +Pro', '30% proteína. Cuidado urinario',
        pres('Bolsa 500 g', 'Bolsa 1 kg', 'Bulto 8 kg')),
      prod('Mirringo Arena para gatos', 'Mirringo Arena', 'Aglomerante, neutraliza olores',
        pres('Bolsa 5 kg', 'Bolsa 10 kg')),
    ],
  },
  {
    nombre: 'Snacks Petit Bites',
    corto: '🍖 Snacks Petit Bites',
    descripcion: 'Trozos para perros y gatos',
    hijos: [
      prod('Petit Bites Trozos de Cerdo', 'Petit Bites Cerdo', 'Snack 100% natural', pres('Paquete')),
      prod('Petit Bites Trozos de Pollo', 'Petit Bites Pollo', 'Snack 100% natural', pres('Paquete')),
      prod('Petit Bites Trozos de Salmón', 'Petit Bites Salmón', 'Snack 100% natural', pres('Paquete')),
    ],
  },
  {
    nombre: 'Cerdos',
    corto: '🐷 Cerdos',
    descripcion: 'Concentrados Contegral',
    hijos: [
      {
        nombre: 'Cerdos: lechones y levante',
        corto: 'Lechones y levante',
        descripcion: 'Contegral, bulto 40 kg',
        hijos: [
          prod('Contegral Iniciación Cerdos', 'Iniciación Cerdos', 'Contegral', BULTO_40()),
          prod('Contegral Maxi Lechones 337', 'Maxi Lechones 337', 'Industrial. 18% proteína', BULTO_40()),
          prod('Contegral Cerdos SPR Levante', 'Cerdos SPR Levante', 'Tecnificada. 17% proteína', BULTO_40()),
          prod('Contegral Cerdos Levante', 'Cerdos Levante', 'Estándar. 15% proteína', BULTO_40()),
        ],
      },
      {
        nombre: 'Cerdos: engorde y finalización',
        corto: 'Engorde y finalización',
        descripcion: 'Contegral, bulto 40 kg',
        hijos: [
          prod('Contegral Maxi Cerdos 337', 'Maxi Cerdos 337', 'Industrial. 16% proteína', BULTO_40()),
          prod('Contegral Ma-Xi Cerdos Finalizador 337', 'Ma-Xi Finalizador 337', 'Industrial. 16% proteína', BULTO_40()),
          prod('Contegral Cerdos Super Engorde', 'Cerdos Super Engorde', 'Tecnificada. 15% proteína', BULTO_40()),
          prod('Contegral Cerdos SPR Engorde Finalizador', 'SPR Engorde Finalizador', 'Tecnificada. 15% proteína', BULTO_40()),
          prod('Contegral Cerdos Engorde', 'Cerdos Engorde', 'Estándar. 13% proteína', BULTO_40()),
        ],
      },
      {
        nombre: 'Cerdas de cría',
        corto: 'Cerdas',
        descripcion: 'Gestación y lactancia',
        hijos: [
          prod('Contegral Cerdas Gestación', 'Cerdas Gestación', 'Tecnificada. 13% proteína', BULTO_40()),
          prod('Contegral Cerdas Lactancia', 'Cerdas Lactancia', 'Tecnificada. 15% proteína', BULTO_40()),
        ],
      },
    ],
  },
  {
    nombre: 'Aves',
    corto: '🐔 Pollos y gallinas',
    descripcion: 'Concentrados Contegral',
    hijos: [
      {
        nombre: 'Pollos de engorde',
        corto: 'Pollos de engorde',
        descripcion: 'Contegral, de pollito a engorde',
        hijos: [
          prod('Contegral Preiniciación Pollitos', 'Preiniciación Pollitos', 'Industrial. Día 1 al 10', BULTO_40()),
          prod('Contegral Maxi Pollitos', 'Maxi Pollitos', 'Industrial. Día 10 al 21',
            pres('Bulto 40 kg', 'Paca 20 kg (20 x 1 kg)')),
          prod('Contegral Pollitos Iniciación', 'Pollitos Iniciación', 'Tecnificada. Día 1 al 21', BULTO_40()),
          prod('Contegral Pollo Iniciación', 'Pollo Iniciación', 'Estándar. 21% proteína', BULTO_40()),
          prod('Contegral Pollo Engorde', 'Pollo Engorde', 'Estándar. 19% proteína', BULTO_40()),
          prod('Contegral Broiler Pigmentado', 'Broiler Pigmentado', 'Tecnificada. Engorde pigmentado', BULTO_40()),
        ],
      },
      {
        nombre: 'Gallinas ponedoras',
        corto: 'Gallinas ponedoras',
        descripcion: 'Contegral, pollas y postura',
        hijos: [
          prod('Contegral Pollas', 'Pollas', 'Industrial. 17% proteína, antes de postura',
            pres('Bulto 40 kg', 'Paca 20 kg (20 x 1 kg)')),
          prod('Contegral Ponedoras Pigmento', 'Ponedoras Pigmento', 'Tecnificada. Gallinas ponedoras', BULTO_40()),
          prod('Contegral Ponedora Extra I Pigmento', 'Ponedora Extra I', 'Industrial. Gallinas ponedoras', BULTO_40()),
        ],
      },
    ],
  },
  {
    nombre: 'Granos y maíz',
    corto: '🌽 Granos y maíz',
    descripcion: 'Maíz molido y trillado',
    hijos: [
      prod('Maíz molido', 'Maíz molido', '', pres('Bulto')),
      prod('Trillado blanco', 'Trillado blanco', '', pres('Bulto')),
      prod('Trillado amarillo', 'Trillado amarillo', '', pres('Bulto')),
    ],
  },
];
