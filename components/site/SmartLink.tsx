import Link from "next/link";
import type { AppLocale } from "@/lib/locale";
import { href } from "@/lib/links";

/** Enlace de contenido: interno con idioma, ancla o externo. */
export default function SmartLink({
  to,
  locale,
  className,
  children,
  id,
}: {
  to: string;
  locale: AppLocale;
  className?: string;
  children: React.ReactNode;
  id?: string;
}) {
  if (to.startsWith("#")) return <a href={to} className={className} id={id}>{children}</a>;
  if (/^https?:/.test(to)) return <a href={to} className={className} id={id} target="_blank" rel="noopener">{children}</a>;
  return <Link href={href(locale, to)} className={className} id={id}>{children}</Link>;
}
