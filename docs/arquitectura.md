# Arquitectura

Mismo esquema que `villarrealcf-web`: WordPress es el backend (contenido, productos, pedidos y pagos) y Next.js
lo pinta. El navegador **nunca** habla con WooCommerce directamente: las claves `WC_CONSUMER_KEY/SECRET` solo existen
en el servidor de Next (`lib/woocommerce/client.ts` importa `server-only`).

```
navegador ──> Next.js (Vercel) ──REST──> WordPress + WooCommerce
                 │                          │
                 │ 1. crea pedido (pending) │
                 │<── payment_url ──────────│
navegador ──────────── 2. order-pay ───────>│── Redsys / Bizum / SeQura
                                            │<── 3. IPN (notificación de pago)
navegador <── 4. redirección a /pedido/confirmacion/?order=&key=   (mu-plugin)
```

## Carpetas

| Carpeta | Contenido |
| --- | --- |
| `app/` | Páginas (App Router) y rutas API (`app/api/*`) |
| `components/blocks/` | Un componente por bloque de contenido (`hero`, `stats`, `tournament`…) + `BlockRenderer` |
| `components/site/` | Cabecera, pie, modales (contacto, dossier, YouTube), formularios |
| `components/shop/` | Campus: ficha, carrito, checkout, confirmación, pasarela simulada |
| `components/registration/` | Asistente de inscripción de equipos del torneo |
| `components/ui/` | Componentes shadcn/radix (copiados de villarrealcf-web) |
| `lib/` | Acceso a datos (`content.ts`, `woocommerce/*`, `tournament.ts`), reglas (`registration.ts`), esquemas zod |
| `lib/mocks/` | Datos de prueba con la misma forma que devolverá WordPress |
| `messages/` | Textos de interfaz `es.json` / `en.json` |
| `store/` | Carrito (zustand + localStorage) |
| `wordpress/mu-plugins/` | Plugin que se instala en WordPress (ver `wordpress-woocommerce.md`) |

## Idiomas

`proxy.ts` (antes `middleware.ts`) reescribe `/en/campus/` → `/campus/` y pasa el idioma en la cabecera
`x-campus-locale` y la cookie `campus-locale`. Sin prefijo, redirige a `/es/…` (o al idioma de la cookie o del navegador).
Las páginas leen el idioma con `getServerLocale()` y piden a WordPress `?lang=es|en` (WPML o Polylang).
Para añadir un idioma: `lib/locale.ts`, `messages/xx.json`, `lib/i18n.ts` y la expresión `LOCALES` de `next.config.ts`.

## Contenido

`lib/content.ts` lee `campus/v1/page/{home|julio}` (campo ACF *Flexible Content* `secciones`). Cada fila es un bloque
cuyo layout coincide con `type` en `types/content.ts`; `normalizeAcf()` convierte imágenes ACF en `{src, alt}`.
Un layout desconocido se ignora, así que añadir bloques en WordPress no rompe la web.

## Caché

Lecturas con `next: { revalidate, tags }`. WordPress avisa con `POST /api/revalidate?tag=…` (cabecera
`x-revalidate-secret`) al guardar:

| Etiqueta | Cuándo |
| --- | --- |
| `contenido` | páginas, menús, opciones ACF |
| `productos` | productos, variaciones, stock |
| `pasarelas` | ajustes de pagos |

Checkout, confirmación e inscripción no usan caché (`force-dynamic`, lecturas `revalidate: false`).

## Flujo de campus (producto individual)

1. La ficha (`/campus/[slug]/`) elige variación (turno, modalidad…) y pide los datos del jugador/a.
2. El carrito guarda **qué** se quiere y para **quién**; el precio es solo orientativo.
3. `/api/cart/quote` y `/api/checkout` recalculan precio y stock con lecturas sin caché de WooCommerce.
4. `/api/checkout` crea el pedido `pending` con el método elegido y los datos del participante como metadatos de línea,
   y devuelve `payment_url` + `autopay=1`.
5. Al volver, `/pedido/confirmacion/` lee el pedido comprobando `order_key` (comparación de tiempo constante) y vacía el carrito.

## Flujo de inscripción de equipos (torneo)

Igual que el formulario actual (semana, club, equipos por categoría, packs, consentimientos, revisión) más la forma de pago.
`lib/registration.ts` contiene las reglas (tarifa convenida solo si el club está en la lista, packs = jugadores,
día de llegada para equipos de fuera de Bizkaia…) y se ejecuta **en el navegador y otra vez en el servidor**.
El pedido lleva una línea por tipo de pack (variación del producto del torneo, cantidad = nº de packs), los datos del club
como metadatos legibles y el JSON completo en `_campus_inscripcion` para integraciones.

## Formularios

`/api/contact` recibe `contacto`, `consulta`, `dossier` y `solicitud_julio` y los reenvía a `campus/v1/contact`
(mu-plugin: email + entrada `campus_lead`). Campo trampa `web` contra spam.
