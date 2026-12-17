import type { NextConfig } from "next";

/** Hosts de imagenes: web actual (modo prueba), WordPress y miniaturas de YouTube. */
function host(url: string | undefined): string | null {
  try {
    return url ? new URL(url).hostname : null;
  } catch {
    return null;
  }
}

const imageHosts = [
  "cup.acfootballexperiences.eus",
  host(process.env.NEXT_PUBLIC_ASSETS_URL),
  host(process.env.WORDPRESS_URL),
  "i.ytimg.com",
  "img.youtube.com",
].filter((h, i, all): h is string => !!h && all.indexOf(h) === i);

const LOCALES = "es|en";

const nextConfig: NextConfig = {
  /** URLs con barra final, como WordPress y la web actual. */
  trailingSlash: true,
  staticPageGenerationTimeout: 180,

  images: {
    // NEXT_IMAGE_UNOPTIMIZED=1 sirve las imagenes sin pasar por el optimizador
    // (util en entornos sin salida a Internet desde el servidor).
    unoptimized: process.env.NEXT_IMAGE_UNOPTIMIZED === "1",
    remotePatterns: imageHosts.map((hostname) => ({ protocol: "https" as const, hostname, pathname: "/**" })),
    formats: ["image/avif", "image/webp"],
    minimumCacheTTL: 2592000,
  },

  productionBrowserSourceMaps: false,

  /** URLs de la web actual -> nuevas rutas (mantiene enlaces y SEO). */
  redirects: async () => [
    { source: `/:locale(${LOCALES})/july/`, destination: "/:locale/julio/", permanent: true },
    // Idiomas retirados (la web de referencia tenia euskera y frances)
    { source: "/:old(eu|fr)/:path*", destination: "/es/:path*", permanent: false },
    { source: `/:locale(${LOCALES})/inscripcion-2027/`, destination: "/:locale/inscripcion/", permanent: true },
    { source: "/inscripcion-2027/", destination: "/inscripcion/", permanent: true },
  ],

  headers: async () => [
    { source: "/(.*)", headers: [{ key: "Vary", value: "x-campus-locale" }] },
    {
      // Paginas con datos personales o de pedido: nunca en cache compartida.
      source: `/:locale(${LOCALES})/:page(carrito|finalizar-compra|pedido|pago-simulado|inscripcion)/:rest*`,
      headers: [{ key: "Cache-Control", value: "private, no-store" }],
    },
  ],
};

export default nextConfig;
