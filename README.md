# Villarreal CF · Campus y Torneos — web (Next.js)

Frontend Next.js de **Campus y Torneos**, con la misma arquitectura que `villarrealcf-web`:
**WordPress (contenido) + WooCommerce (inscripciones y pagos) como backend headless** y Next.js 16 / React 19 / Tailwind 4 como frontend.

La estructura y los contenidos de prueba replican <https://cup.acfootballexperiences.eus/>, con la identidad visual
de Villarreal CF (amarillo `#ffe715` + azul `#003c6c`). Idiomas: **castellano (`/es/`) e inglés (`/en/`)**.

## Arrancar

```bash
npm install
cp .env.example .env.local   # sin WORDPRESS_URL funciona con datos de prueba
npm run dev                  # http://localhost:3000 -> /es/
```

Comprobaciones: `npm run typecheck`, `npm run lint`, `npm run build`.

## Qué hay

| Ruta | Qué es | Datos |
| --- | --- | --- |
| `/{es,en}/` | Portada (torneo de junio) | Bloques ACF de la portada de WordPress |
| `/{es,en}/julio/` | Torneo de julio + solicitud de plazas (presupuesto) | Bloques ACF de la página `julio` |
| `/{es,en}/inscripcion/` | Inscripción de equipos del torneo → pedido WooCommerce → pago | Producto variable del torneo |
| `/{es,en}/campus/`, `/campus/[slug]/` | Campus como productos (inscripción individual) | Productos WooCommerce |
| `/carrito/`, `/finalizar-compra/` | Carrito y checkout | WooCommerce (precio y stock se validan en servidor) |
| `/pedido/confirmacion/` | Vuelta desde la pasarela | Pedido WooCommerce (con su `order_key`) |
| `/pago-simulado/` | Pasarela falsa, **solo en modo de prueba** | — |
| `/{slug}/` | Textos legales | Páginas de WordPress |

## Modo de prueba / WordPress

- `DATA_SOURCE=mock` (o sin `WORDPRESS_URL`): todo sale de `lib/mocks/` y los pedidos se guardan en memoria.
  Los pagos se simulan en `/pago-simulado/` (correcto, denegado, transferencia pendiente).
- `DATA_SOURCE=wordpress` + `WORDPRESS_URL` + claves WooCommerce: los datos llegan de la API REST.
  Si WordPress falla al leer contenido, se usan los datos de prueba y se avisa en el log.

Pagos reales (Redsys, Bizum, SeQura, transferencia): Next crea el pedido en WooCommerce y manda al usuario a la
página de pago de WooCommerce (`order-pay`), donde el plugin de cada pasarela hace la redirección. La notificación
(IPN) llega a WordPress, y el mu-plugin devuelve al usuario a `/pedido/confirmacion/`. Más detalle en:

- [`docs/arquitectura.md`](docs/arquitectura.md): carpetas, idiomas, datos, caché y flujos de compra.
- [`docs/wordpress-woocommerce.md`](docs/wordpress-woocommerce.md): plugins, campos ACF, productos, pasarelas y puesta en marcha.

## Pendiente

- **Logo**: `public/images/logo-campus-y-torneos{,-azul,-blanco}.png` (amarillo para fondos oscuros, azul para claros, blanco para color/fotos).
- **Imágenes y textos de prueba**: vienen de la web de referencia (AC CUP). Se sustituyen al cargar el contenido real en WordPress.
- Textos legales de prueba solo en castellano.
