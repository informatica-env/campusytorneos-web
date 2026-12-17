import type { Product } from "@/types/commerce";

/**
 * Catalogo de prueba. Reproduce la forma que devolvera WooCommerce tras pasar
 * por lib/woocommerce/mappers.ts, asi que las paginas no distinguen el origen.
 * Los IDs son ficticios: al conectar WordPress se usaran los reales.
 */
export const MOCK_PRODUCTS: Product[] = [
  {
    id: 102,
    slug: "campus-verano-2027",
    kind: "campus",
    type: "variable",
    name: "Campus de Verano 2027",
    shortDescription:
      "<p>Una semana de entrenamientos con metodología profesional para chicos y chicas de 6 a 16 años.</p>",
    description:
      "<p>Sesiones técnicas y tácticas dirigidas por entrenadores titulados, charlas formativas y actividades complementarias.</p><p>Elige la semana que prefieras. Plazas limitadas por grupo de edad.</p>",
    images: [{ src: "/nueva/assets/img/photos/lz-competicion.webp", alt: "Entrenamiento del campus de verano" }],
    price: 260,
    regularPrice: 260,
    priceRange: { min: 260, max: 290 },
    stockStatus: "instock",
    stockQuantity: null,
    attributes: [
      {
        name: "turno",
        label: "Turno",
        options: [
          { value: "Semana 1 (28 jun – 2 jul)", label: "Semana 1 (28 jun – 2 jul)" },
          { value: "Semana 2 (5 – 9 jul)", label: "Semana 2 (5 – 9 jul)" },
          { value: "Semana 3 (12 – 16 jul)", label: "Semana 3 (12 – 16 jul)" },
        ],
      },
      {
        name: "modalidad",
        label: "Modalidad",
        options: [
          { value: "Sin comida", label: "Sin comida" },
          { value: "Con comida", label: "Con comida" },
        ],
      },
    ],
    variations: [
      { id: 1021, attributes: { turno: "Semana 1 (28 jun – 2 jul)", modalidad: "Sin comida" }, price: 260, regularPrice: 260, stockStatus: "instock", stockQuantity: 12 },
      { id: 1022, attributes: { turno: "Semana 1 (28 jun – 2 jul)", modalidad: "Con comida" }, price: 290, regularPrice: 290, stockStatus: "instock", stockQuantity: 8 },
      { id: 1023, attributes: { turno: "Semana 2 (5 – 9 jul)", modalidad: "Sin comida" }, price: 260, regularPrice: 260, stockStatus: "instock", stockQuantity: 20 },
      { id: 1024, attributes: { turno: "Semana 2 (5 – 9 jul)", modalidad: "Con comida" }, price: 290, regularPrice: 290, stockStatus: "outofstock", stockQuantity: 0 },
      { id: 1025, attributes: { turno: "Semana 3 (12 – 16 jul)", modalidad: "Sin comida" }, price: 260, regularPrice: 260, stockStatus: "instock", stockQuantity: 30 },
      { id: 1026, attributes: { turno: "Semana 3 (12 – 16 jul)", modalidad: "Con comida" }, price: 290, regularPrice: 290, stockStatus: "instock", stockQuantity: 15 },
    ],
    meta: {
      startDate: "2027-06-28",
      endDate: "2027-07-16",
      location: "Instalaciones deportivas (por confirmar)",
      ages: "6 a 16 años",
      schedule: "Lunes a viernes, 9:00 – 14:00 (15:30 con comida)",
      includes: ["Equipación completa", "Seguro", "Diploma y foto de grupo", "Avituallamiento diario"],
      sequraEnabled: true,
    },
    categories: [{ slug: "campus", name: "Campus" }],
  },
  {
    id: 103,
    slug: "campus-semana-santa-2027",
    kind: "campus",
    type: "simple",
    name: "Campus de Semana Santa 2027",
    shortDescription: "<p>Cuatro días de fútbol en vacaciones de Semana Santa.</p>",
    description: "<p>Entrenamientos por grupos de edad y nivel, con un torneo final entre los participantes.</p>",
    images: [{ src: "/nueva/assets/img/photos/lz-nino-balon.webp", alt: "Jugadores del campus de Semana Santa" }],
    price: 175,
    regularPrice: 195,
    stockStatus: "instock",
    stockQuantity: 18,
    attributes: [],
    variations: [],
    meta: {
      startDate: "2027-03-29",
      endDate: "2027-04-01",
      location: "Bizkaia",
      ages: "6 a 14 años",
      schedule: "9:00 – 14:00",
      includes: ["Camiseta oficial", "Seguro", "Almuerzo diario"],
      sequraEnabled: false,
    },
    categories: [{ slug: "campus", name: "Campus" }],
  },
  {
    id: 104,
    slug: "campus-porteros-2027",
    kind: "campus",
    type: "simple",
    name: "Campus de Porteros 2027",
    shortDescription: "<p>Tecnificación específica para porteros y porteras.</p>",
    description: "<p>Grupos reducidos y entrenadores especialistas en la portería.</p>",
    images: [{ src: "/nueva/assets/img/photos/lz-medallas.webp", alt: "Portero blocando un balón" }],
    price: 210,
    regularPrice: 210,
    stockStatus: "outofstock",
    stockQuantity: 0,
    attributes: [],
    variations: [],
    meta: {
      startDate: "2027-07-19",
      endDate: "2027-07-23",
      location: "Bizkaia",
      ages: "9 a 16 años",
      includes: ["Guantes oficiales", "Equipación de portero", "Seguro"],
    },
    categories: [{ slug: "campus", name: "Campus" }],
  },
];
