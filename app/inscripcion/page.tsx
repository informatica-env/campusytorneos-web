import type { Metadata } from "next";
import RegistrationWizard from "@/components/registration/RegistrationWizard";
import { getDictionary } from "@/lib/i18n";
import { getServerLocale } from "@/lib/locale-server";
import { getTournament, toPublic } from "@/lib/tournament";
import { getPaymentMethods } from "@/lib/woocommerce/gateways";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const dict = await getDictionary(await getServerLocale());
  return { title: { absolute: dict.registration.page_title }, description: dict.registration.h1sub };
}

export default async function RegistrationPage() {
  const locale = await getServerLocale();
  const dict = await getDictionary(locale);
  const [tournament, methods] = await Promise.all([
    getTournament(locale).then(toPublic).catch((e) => {
      console.error("[inscripcion] torneo", e);
      return null;
    }),
    getPaymentMethods(locale).catch(() => []),
  ]);
  const r = dict.registration;

  return (
    <section className="t-light min-h-screen px-[5vw] pb-24 pt-32 md:pt-40">
      <div className="mx-auto max-w-6xl">
        <div className="kicker">{r.sello}</div>
        <h1 className="h-big" style={{ fontSize: "clamp(44px,7vw,110px)" }}>
          {r.h1}
        </h1>
        <p className="lead">{r.h1sub}</p>
        {tournament ? (
          <RegistrationWizard tournament={tournament} methods={methods} />
        ) : (
          <p className="mt-12 rounded-2xl bg-white p-8 text-lg">{r.e_catalog}</p>
        )}
      </div>
    </section>
  );
}
