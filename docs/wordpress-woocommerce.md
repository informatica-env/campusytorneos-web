# WordPress + WooCommerce: puesta en marcha

Guía para montar el backend y conectarlo a esta web. Mientras no exista, la web funciona con datos de prueba
(`DATA_SOURCE=mock`).

## 1. Plugins

| Plugin | Para qué |
| --- | --- |
| WooCommerce | Productos (campus, torneo), pedidos, emails, stock |
| Pasarela Redsys (p. ej. «WooCommerce Redsys Gateway» de José Conti, o el oficial de Redsys) | Tarjeta y Bizum |
| seQura (oficial) | Pago fraccionado |
| ACF Pro | Bloques de las páginas (Flexible Content), página de ajustes, campos de producto |
| WPML o Polylang (+ WooCommerce Multilingual si es WPML) | Castellano / inglés (`?lang=es|en` en la API) |
| `wordpress/mu-plugins/campus-headless.php` (este repo) | Unión con Next (ver punto 2) |

## 2. mu-plugin y wp-config.php

Copia `wordpress/mu-plugins/campus-headless.php` a `wp-content/mu-plugins/` y añade a `wp-config.php`:

```php
define( 'CAMPUS_NEXT_URL', 'https://campusytorneos.villarrealcf.es' ); // web Next, sin barra final
define( 'CAMPUS_REVALIDATE_SECRET', '...' ); // = REVALIDATE_SECRET en Next
define( 'CAMPUS_CONTACT_SECRET', '...' );    // = CONTACT_SHARED_SECRET en Next
define( 'CAMPUS_CONTACT_TO', 'info@...' );   // destinatario de los formularios
```

Qué hace:

- **Pagos**: en pedidos creados desde Next (meta `_campus_headless = yes`) cambia la URL de «pedido recibido» y la de
  cancelación por `CAMPUS_NEXT_URL/{idioma}/pedido/confirmacion/?order=&key=` (con `&cancelled=1` si se cancela),
  permite esa redirección, no pide verificar el email en `order-pay` y, con `?autopay=1`, envía el formulario de pago
  solo para que el usuario pase directamente a Redsys / Bizum / seQura.
- **Caché**: avisa a `/api/revalidate` al guardar productos, stock, páginas, menús, opciones ACF y ajustes de pago.
- **API** `campus/v1`: `GET /menu/{main|footer|legal}`, `GET /settings`, `GET /page/{slug}` (la portada es `home`),
  `POST /contact` (con cabecera `x-campus-secret`).
- Menús `main`, `footer`, `legal`; página de opciones ACF «Ajustes web (Next)»; tipo de contenido `campus_lead`
  (solicitudes de los formularios); caja con los datos de la inscripción en el pedido del admin.

## 3. Claves para Next

- **WooCommerce › Ajustes › Avanzado › REST API**: clave de lectura/escritura → `WC_CONSUMER_KEY`, `WC_CONSUMER_SECRET`.
  Si el hosting elimina la cabecera `Authorization`, `WC_AUTH_QUERY=1`.
- **Usuarios › Perfil › Contraseñas de aplicación** (usuario con permiso para subir medios) → `WP_APP_USER`, `WP_APP_PASSWORD`
  (solo para subir escudos de club).
- Guárdalas en las variables de entorno del hosting (Vercel), nunca en el repositorio. Ver `.env.example`.

## 4. Páginas (contenido)

- Portada y página `julio`: campo ACF **Flexible Content** `secciones`. Cada layout se llama igual que el `type` de
  `types/content.ts` (`hero`, `stats`, `gallery`, `tournament`, `structure`, `format`, `timeline`, `photo`, `visit`,
  `club`, `distances`, `app`, `video`, `quoteRequest`, `faq`) y sus subcampos igual que las propiedades de cada tipo.
  `lib/mocks/data/pages-es.json` es un ejemplo completo de lo que debe devolver la API.
- Textos con formato (títulos, entradillas) admiten `<b>`, `<i>`, `<br>`, `<span class="red">` (destacado) y `<span class="muted">`.
- Legales: páginas normales de WordPress con slug `aviso-legal`, `politica-de-privacidad`, `proteccion-de-datos`,
  `politica-de-cookies`, `cesion-imagenes`.
- **Ajustes web (Next)**: `phones` (repetidor `who`/`tel`), `email`, `instagram`, `appStore`, `googlePlay`, `dossiers` (`es`, `en`: archivo PDF).

## 5. Campus (productos)

Un producto por campus, **simple** o **variable** (atributos tipo *Turno*, *Modalidad*; una variación por combinación,
con su precio y stock). Gestiona stock = plazas. Campos (ACF en el producto):

| Campo | Ejemplo |
| --- | --- |
| `campus_tipo` | `campus` |
| `campus_fecha_inicio` / `campus_fecha_fin` | `2027-06-28` |
| `campus_ubicacion`, `campus_edades`, `campus_horario` | texto |
| `campus_incluye` | área de texto, un elemento por línea |
| `campus_sequra` | `1` para mostrar el aviso de pago fraccionado |

Opcional: pon los campus en una categoría y su ID en `WC_PRODUCT_CATEGORY_ID`.
Los datos del participante llegan como metadatos de cada línea del pedido (Participante, Fecha de nacimiento, Talla…).

## 6. Torneo (inscripción de equipos)

Un **producto variable** (slug en `WC_TOURNAMENT_PRODUCT_SLUG`) con 6 variaciones identificadas por el final del SKU:

| SKU termina en | Tarifa | Pack | Precio de prueba |
| --- | --- | --- | --- |
| `-CONV-P0` / `-CONV-P1` / `-CONV-P2` | club convenido | sin entrada / +1 / +2 entradas | 70 / 89 / 99 € |
| `-GEN-P0` / `-GEN-P1` / `-GEN-P2` | general | sin entrada / +1 / +2 entradas | 85 / 99 / 109 € |

Los precios los pone WooCommerce. Semanas, categorías, días de llegada y clubes convenidos van en el campo
`campus_torneo_config` del producto (JSON):

```json
{
  "edition": 2027,
  "weeks": [
    {
      "id": "1", "start": "2027-06-01", "end": "2027-06-06",
      "arrivalDays": [{ "id": "2027-06-01", "labels": { "es": "1 de junio (martes)", "en": "1 June (Tuesday)" } }],
      "categories": [{ "id": "infantil-u14", "birthYears": "2013", "names": { "es": "Infantil U14", "en": "U14" } }]
    }
  ],
  "clubs": [{ "id": "C001", "name": "Club de ejemplo" }]
}
```

Ejemplo completo: `lib/mocks/data/tournament.json`. El pedido guarda los datos del club como metadatos legibles y el
detalle completo en `_campus_inscripcion` (JSON).

## 7. Pasarelas

Activa en **WooCommerce › Ajustes › Pagos** las que se vayan a usar. Next muestra las activas (o las de
`WC_PAYMENT_GATEWAYS`, en ese orden). IDs habituales: `redsys`, `bizumredsys`, `sequra`, `bacs` (transferencia).

- **Redsys**: datos del comercio (FUC, terminal, clave SHA-256) en el plugin. La URL de notificación es la de WordPress (el plugin la pone sola).
- **seQura**: credenciales del comercio en el plugin; seQura valida importes y datos del comprador en su propia ventana.
- La página `order-pay` aparece solo un instante (autoenvío). Conviene darle un estilo mínimo con los colores del club.
- Primero en modo pruebas (entorno de test de Redsys y sandbox de seQura). Después pasa a real.

## 8. Comprobar la conexión

1. `.env.local` con `DATA_SOURCE=wordpress`, `WORDPRESS_URL` y claves → `npm run dev`.
2. `/es/campus/` muestra los productos; `/es/inscripcion/` carga las categorías del torneo.
3. Compra de prueba → pasarela de test → vuelta a `/es/pedido/confirmacion/` con el pedido en «Procesando».
4. Cambia un precio en WooCommerce → la web lo muestra sin redesplegar (revalidación).
