import Link from "next/link";
import { getDictionary } from "@/lib/i18n";
import { href } from "@/lib/links";
import { getServerLocale } from "@/lib/locale-server";

export default async function NotFound() {
  const locale = await getServerLocale();
  const dict = await getDictionary(locale);
  return (
    <section className="grid min-h-[80vh] place-items-center px-[6vw] pt-28 text-center">
      <div>
        <p className="font-display text-[clamp(120px,22vw,260px)] font-black leading-none text-brand">404</p>
        <p className="lead mx-auto">{dict.common.notFound}</p>
        <Link href={href(locale, "/")} className="btn mt-8">
          Villarreal CF
        </Link>
      </div>
    </section>
  );
}
