<?php
/**
 * Plugin Name: Campus y Torneos — Headless (Next.js)
 * Description: Conecta WordPress/WooCommerce con el frontend Next.js: redirecciones de pago (Redsys, SeQura), revalidacion de cache, menus, ajustes y portada por API.
 * Version:     0.1.0
 *
 * Instalar en wp-content/mu-plugins/ y definir en wp-config.php:
 *
 *   define( 'CAMPUS_NEXT_URL', 'https://campusytorneos.villarrealcf.es' ); // sin barra final
 *   define( 'CAMPUS_REVALIDATE_SECRET', '...' );                      // = REVALIDATE_SECRET en Vercel
 *   define( 'CAMPUS_CONTACT_SECRET', '...' );                         // = CONTACT_SHARED_SECRET en Vercel
 *   define( 'CAMPUS_CONTACT_TO', 'info@ejemplo.es' );                 // destinatario del formulario
 *
 * Ver docs/wordpress-woocommerce.md en el repositorio del frontend.
 */

defined( 'ABSPATH' ) || exit;

/* -------------------------------------------------------------------------
 * Utilidades
 * ---------------------------------------------------------------------- */

function campus_next_url() {
	return defined( 'CAMPUS_NEXT_URL' ) ? untrailingslashit( CAMPUS_NEXT_URL ) : '';
}

/** Pedido creado desde Next (meta _campus_headless = yes). */
function campus_is_headless_order( $order ) {
	return $order instanceof WC_Order && 'yes' === $order->get_meta( '_campus_headless' );
}

function campus_order_locale( $order ) {
	$lang = $order instanceof WC_Order ? $order->get_meta( '_campus_locale' ) : '';
	return in_array( $lang, array( 'es', 'en' ), true ) ? $lang : 'es';
}

/** URL de la pagina de confirmacion en Next. */
function campus_confirmation_url( WC_Order $order, $extra = array() ) {
	$base = campus_next_url();
	if ( ! $base ) {
		return '';
	}
	$args = array_merge(
		array(
			'order' => $order->get_id(),
			'key'   => $order->get_order_key(),
		),
		$extra
	);
	return add_query_arg( $args, $base . '/' . campus_order_locale( $order ) . '/pedido/confirmacion/' );
}

/** Cambia de idioma en WPML / Polylang segun ?lang= */
function campus_switch_language( $lang ) {
	if ( ! $lang ) {
		return;
	}
	do_action( 'wpml_switch_language', $lang );
	if ( function_exists( 'PLL' ) && function_exists( 'pll_languages_list' ) && in_array( $lang, pll_languages_list(), true ) ) {
		PLL()->curlang = PLL()->model->get_language( $lang );
	}
}

/* -------------------------------------------------------------------------
 * 1. Pagos: volver a Next despues de Redsys / SeQura
 * ---------------------------------------------------------------------- */

// "Pedido recibido" -> /{lang}/pedido/confirmacion/?order=&key= en Next.
// Redsys y SeQura usan $gateway->get_return_url( $order ), que pasa por aqui.
add_filter(
	'woocommerce_get_checkout_order_received_url',
	function ( $url, $order ) {
		if ( campus_is_headless_order( $order ) ) {
			$next = campus_confirmation_url( $order );
			return $next ? $next : $url;
		}
		return $url;
	},
	20,
	2
);

// URL de cancelacion / pago KO -> confirmacion en Next (muestra "pago no completado" y permite reintentar).
foreach ( array( 'woocommerce_get_cancel_order_url', 'woocommerce_get_cancel_order_url_raw' ) as $campus_hook ) {
	add_filter(
		$campus_hook,
		function ( $url ) {
			// Estos filtros no reciben el pedido: se localiza por la query de la URL original.
			$order_id = absint( wp_parse_args( wp_parse_url( $url, PHP_URL_QUERY ) )['order_id'] ?? 0 );
			$order    = $order_id ? wc_get_order( $order_id ) : false;
			if ( campus_is_headless_order( $order ) ) {
				$next = campus_confirmation_url( $order, array( 'cancelled' => 1 ) );
				return $next ? $next : $url;
			}
			return $url;
		},
		20
	);
}

// Permitir wp_safe_redirect() hacia el dominio de Next.
add_filter(
	'allowed_redirect_hosts',
	function ( $hosts ) {
		$host = wp_parse_url( campus_next_url(), PHP_URL_HOST );
		if ( $host ) {
			$hosts[] = $host;
		}
		return $hosts;
	}
);

// WooCommerce pide verificar el email del invitado en order-pay / order-received
// cuando la sesion no es la que creo el pedido. Nuestros pedidos se crean por
// API, asi que la sesion nunca coincide: la clave del pedido (key=) ya protege.
add_filter(
	'woocommerce_order_email_verification_required',
	function ( $required, $order ) {
		return campus_is_headless_order( $order ) ? false : $required;
	},
	10,
	2
);

// Las condiciones ya se aceptaron en Next (meta _campus_acepta_condiciones).
add_filter(
	'woocommerce_checkout_show_terms',
	function ( $show ) {
		if ( is_wc_endpoint_url( 'order-pay' ) ) {
			$order = wc_get_order( absint( get_query_var( 'order-pay' ) ) );
			if ( campus_is_headless_order( $order ) ) {
				return false;
			}
		}
		return $show;
	}
);

// ?autopay=1: selecciona la pasarela del pedido y envia el formulario de
// order-pay automaticamente. Solo una vez por pedido y pestaña (si el pago
// falla y se vuelve, el usuario ve el formulario normal y puede elegir otra).
add_action(
	'wp_footer',
	function () {
		if ( empty( $_GET['autopay'] ) || ! is_wc_endpoint_url( 'order-pay' ) ) { // phpcs:ignore WordPress.Security.NonceVerification
			return;
		}
		$order = wc_get_order( absint( get_query_var( 'order-pay' ) ) );
		if ( ! campus_is_headless_order( $order ) || ! $order->needs_payment() ) {
			return;
		}
		$method = esc_js( $order->get_payment_method() );
		$flag   = 'campus_autopay_' . $order->get_id();
		?>
		<script>
		(function () {
			var flag = <?php echo wp_json_encode( $flag ); ?>;
			if (sessionStorage.getItem(flag)) return;
			sessionStorage.setItem(flag, '1');
			function go() {
				var radio = document.querySelector('input[name="payment_method"][value="<?php echo $method; // phpcs:ignore ?>"]');
				var btn = document.getElementById('place_order');
				if (!radio || !btn) return;
				radio.checked = true;
				radio.dispatchEvent(new Event('change', { bubbles: true }));
				if (window.jQuery) window.jQuery(document.body).trigger('payment_method_selected');
				setTimeout(function () { btn.click(); }, 150);
			}
			if (document.readyState === 'complete') go(); else window.addEventListener('load', go);
		})();
		</script>
		<?php
	}
);

/* -------------------------------------------------------------------------
 * 2. Admin: datos extra del pedido
 * ---------------------------------------------------------------------- */

add_action(
	'woocommerce_admin_order_data_after_billing_address',
	function ( $order ) {
		if ( ! campus_is_headless_order( $order ) ) {
			return;
		}
		$rows = array(
			'DNI'                    => $order->get_meta( '_billing_dni' ),
			'Idioma'                 => campus_order_locale( $order ),
			'Acepta condiciones'     => $order->get_meta( '_campus_acepta_condiciones' ),
			'Cesión derechos imagen' => $order->get_meta( '_campus_acepta_derechos_imagen' ),
			'Acepta comunicaciones'  => $order->get_meta( '_campus_acepta_comunicaciones' ),
		);
		echo '<div class="campus-headless-meta"><h3>Inscripción web</h3>';
		foreach ( $rows as $label => $value ) {
			printf( '<p><strong>%s:</strong> %s</p>', esc_html( $label ), esc_html( $value ? $value : '—' ) );
		}
		echo '</div>';
	}
);

/* -------------------------------------------------------------------------
 * 3. Revalidacion de la cache de Next
 * ---------------------------------------------------------------------- */

function campus_revalidate( $tag ) {
	static $sent = array();
	if ( isset( $sent[ $tag ] ) || ! campus_next_url() || ! defined( 'CAMPUS_REVALIDATE_SECRET' ) ) {
		return;
	}
	$sent[ $tag ] = true;
	wp_remote_post(
		campus_next_url() . '/api/revalidate?tag=' . rawurlencode( $tag ),
		array(
			'blocking' => false,
			'timeout'  => 3,
			'headers'  => array( 'x-revalidate-secret' => CAMPUS_REVALIDATE_SECRET ),
		)
	);
}

$campus_product_hooks = array(
	'woocommerce_update_product',
	'woocommerce_new_product',
	'woocommerce_delete_product',
	'woocommerce_product_set_stock',
	'woocommerce_variation_set_stock',
	'woocommerce_product_set_stock_status',
	'woocommerce_variation_set_stock_status',
	'woocommerce_save_product_variation',
);
foreach ( $campus_product_hooks as $campus_hook ) {
	add_action( $campus_hook, fn() => campus_revalidate( 'productos' ) );
}
// La venta reduce stock: refrescar tambien cuando se paga un pedido.
add_action( 'woocommerce_reduce_order_stock', fn() => campus_revalidate( 'productos' ) );

add_action(
	'save_post',
	function ( $post_id, $post ) {
		if ( wp_is_post_revision( $post_id ) || 'publish' !== $post->post_status ) {
			return;
		}
		if ( in_array( $post->post_type, array( 'page', 'post' ), true ) ) {
			campus_revalidate( 'contenido' );
		}
	},
	10,
	2
);
add_action( 'wp_update_nav_menu', fn() => campus_revalidate( 'contenido' ) );
add_action(
	'acf/save_post',
	function ( $post_id ) {
		if ( 'options' === $post_id || 0 === strpos( (string) $post_id, 'options' ) ) {
			campus_revalidate( 'contenido' );
		}
	},
	20
);
add_action( 'woocommerce_update_options_checkout', fn() => campus_revalidate( 'pasarelas' ) );

/* -------------------------------------------------------------------------
 * 4. Menus y API de contenido (campus/v1)
 * ---------------------------------------------------------------------- */

add_action(
	'after_setup_theme',
	function () {
		register_nav_menus(
			array(
				'main'   => 'Menú principal (Next)',
				'footer' => 'Menú pie (Next)',
				'legal'  => 'Menú legal (Next)',
			)
		);
	}
);

if ( function_exists( 'acf_add_options_page' ) ) {
	add_action(
		'acf/init',
		function () {
			acf_add_options_page(
				array(
					'page_title' => 'Ajustes web (Next)',
					'menu_slug'  => 'campus-ajustes',
					'capability' => 'manage_options',
				)
			);
		}
	);
}

/** Convierte URLs absolutas de WP a rutas relativas para Next. */
function campus_relative_url( $url ) {
	$home = untrailingslashit( home_url() );
	if ( 0 === strpos( $url, $home ) ) {
		$path = substr( $url, strlen( $home ) );
		$path = preg_replace( '#^/(es|eu|en)(/|$)#', '/', $path );
		return $path ? $path : '/';
	}
	return $url;
}

function campus_menu_tree( $location ) {
	$locations = get_nav_menu_locations();
	if ( empty( $locations[ $location ] ) ) {
		return array();
	}
	$menu_id = apply_filters( 'wpml_object_id', $locations[ $location ], 'nav_menu', true );
	$items   = wp_get_nav_menu_items( $menu_id ) ?: array();
	$by_id   = array();
	foreach ( $items as $item ) {
		$by_id[ $item->ID ] = array(
			'label'    => html_entity_decode( $item->title ),
			'href'     => campus_relative_url( $item->url ),
			'external' => '_blank' === $item->target,
			'parent'   => (int) $item->menu_item_parent,
			'children' => array(),
		);
	}
	$tree = array();
	foreach ( array_reverse( $by_id, true ) as $id => $node ) {
		$parent = $node['parent'];
		unset( $node['parent'] );
		if ( empty( $node['children'] ) ) {
			unset( $node['children'] );
		}
		if ( $parent && isset( $by_id[ $parent ] ) ) {
			array_unshift( $by_id[ $parent ]['children'], $node );
		} else {
			array_unshift( $tree, $node );
		}
	}
	return $tree;
}

add_action(
	'init',
	function () {
		register_post_type(
			'campus_lead',
			array(
				'label'        => 'Leads web',
				'public'       => false,
				'show_ui'      => true,
				'menu_icon'    => 'dashicons-email',
				'supports'     => array( 'title', 'editor' ),
				'capabilities' => array( 'create_posts' => 'do_not_allow' ),
				'map_meta_cap' => true,
			)
		);
	}
);

add_action(
	'rest_api_init',
	function () {
		$lang_arg = array(
			'lang' => array(
				'type'              => 'string',
				'sanitize_callback' => 'sanitize_key',
			),
		);

		register_rest_route(
			'campus/v1',
			'/menu/(?P<location>main|footer|legal)',
			array(
				'methods'             => 'GET',
				'permission_callback' => '__return_true',
				'args'                => $lang_arg,
				'callback'            => function ( WP_REST_Request $req ) {
					campus_switch_language( $req['lang'] );
					return rest_ensure_response( campus_menu_tree( $req['location'] ) );
				},
			)
		);

		// Ajustes globales (pagina de opciones ACF "Ajustes web (Next)"). Campos:
		//   phones (repeater: who, tel) · email · instagram · appStore · googlePlay
		//   dossiers (grupo: es, en -> campo Archivo, devuelve URL)
		register_rest_route(
			'campus/v1',
			'/settings',
			array(
				'methods'             => 'GET',
				'permission_callback' => '__return_true',
				'args'                => $lang_arg,
				'callback'            => function ( WP_REST_Request $req ) {
					campus_switch_language( $req['lang'] );
					if ( ! function_exists( 'get_field' ) ) {
						return new WP_Error( 'acf_missing', 'ACF no activo', array( 'status' => 501 ) );
					}
					$out = array();
					foreach ( array( 'phones', 'email', 'instagram', 'appStore', 'googlePlay', 'dossiers' ) as $key ) {
						$value = get_field( $key, 'option' );
						if ( $value ) {
							$out[ $key ] = $value;
						}
					}
					return rest_ensure_response( (object) $out );
				},
			)
		);

		// Paginas por bloques: devuelve el Flexible Content "secciones" de la
		// pagina indicada. "home" = pagina de portada (Ajustes > Lectura).
		// Cada layout se llama igual que el bloque de Next (types/content.ts).
		register_rest_route(
			'campus/v1',
			'/page/(?P<slug>[a-z0-9-]+)',
			array(
				'methods'             => 'GET',
				'permission_callback' => '__return_true',
				'args'                => $lang_arg,
				'callback'            => function ( WP_REST_Request $req ) {
					campus_switch_language( $req['lang'] );
					$slug = $req['slug'];
					$id   = 'home' === $slug ? (int) get_option( 'page_on_front' ) : ( get_page_by_path( $slug )->ID ?? 0 );
					if ( $id && $req['lang'] ) {
						$id = (int) apply_filters( 'wpml_object_id', $id, 'page', true, $req['lang'] );
					}
					if ( ! $id || ! function_exists( 'get_field' ) ) {
						return new WP_Error( 'not_found', 'Página no encontrada', array( 'status' => 404 ) );
					}
					return rest_ensure_response(
						array(
							'id'        => $id,
							'secciones' => get_field( 'secciones', $id ) ?: array(),
						)
					);
				},
			)
		);

		// Formularios de la web: contacto, consulta, dossier, solicitud_julio.
		// Lo llama /api/contact de Next (servidor a servidor, ya validado).
		// Envia un email y guarda el lead como entrada privada "campus_lead".
		register_rest_route(
			'campus/v1',
			'/contact',
			array(
				'methods'             => 'POST',
				'permission_callback' => function ( WP_REST_Request $req ) {
					return defined( 'CAMPUS_CONTACT_SECRET' )
						&& hash_equals( CAMPUS_CONTACT_SECRET, (string) $req->get_header( 'x-campus-secret' ) );
				},
				'callback'            => function ( WP_REST_Request $req ) {
					$data  = (array) $req->get_json_params();
					$tipo  = sanitize_key( $data['tipo'] ?? 'contacto' );
					$email = sanitize_email( $data['email'] ?? '' );
					if ( ! is_email( $email ) ) {
						return new WP_Error( 'invalid', 'Datos no válidos', array( 'status' => 400 ) );
					}
					$lines = array();
					foreach ( $data as $key => $value ) {
						if ( is_scalar( $value ) && '' !== $value ) {
							$lines[] = sprintf( '%s: %s', sanitize_key( $key ), sanitize_textarea_field( (string) $value ) );
						}
					}
					$body = implode( "\n", $lines );

					wp_insert_post(
						array(
							'post_type'    => 'campus_lead',
							'post_status'  => 'private',
							'post_title'   => sprintf( '[%s] %s', $tipo, $email ),
							'post_content' => $body,
						)
					);

					$to = defined( 'CAMPUS_CONTACT_TO' ) ? CAMPUS_CONTACT_TO : get_option( 'admin_email' );
					$ok = wp_mail( $to, '[Web · ' . $tipo . '] ' . $email, $body, array( 'Reply-To: ' . $email ) );
					return $ok ? rest_ensure_response( array( 'ok' => true ) ) : new WP_Error( 'mail', 'No se pudo enviar', array( 'status' => 500 ) );
				},
			)
		);
	}
);
