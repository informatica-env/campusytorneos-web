"use client";

import { useEffect, useRef, useState } from "react";
import { localeToIntl, type AppLocale } from "@/lib/locale";

/** Contador animado al entrar en pantalla (como los datos de la web actual). */
export default function CountUp({ to, prefix, locale }: { to: number; prefix?: string | null; locale: AppLocale }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [value, setValue] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const start = performance.now();
      const dur = reduce ? 0 : 1800;
      const tick = (t: number) => {
        const p = dur ? Math.min(1, (t - start) / dur) : 1;
        setValue(Math.round(to * (1 - Math.pow(1 - p, 3))));
        if (p < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    });
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [to]);

  return (
    <span ref={ref}>
      {prefix}
      {new Intl.NumberFormat(localeToIntl(locale)).format(value)}
    </span>
  );
}
