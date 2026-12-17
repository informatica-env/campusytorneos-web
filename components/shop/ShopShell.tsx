/** Contenedor comun de las paginas de tienda (fondo claro, hueco para la nav). */
export default function ShopShell({ kicker, title, lead, children }: { kicker?: string; title: string; lead?: string; children: React.ReactNode }) {
  return (
    <section className="t-light min-h-screen px-[6vw] pb-24 pt-32 md:pt-40">
      <div className="mx-auto max-w-6xl">
        {kicker && <div className="kicker">{kicker}</div>}
        <h1 className="h-big" style={{ fontSize: "clamp(40px,6vw,90px)" }}>
          {title}
        </h1>
        {lead && <p className="lead">{lead}</p>}
        <div className="mt-12">{children}</div>
      </div>
    </section>
  );
}
