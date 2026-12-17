import { CURRENCY } from "@/lib/config";
import { localeToIntl, type AppLocale } from "@/lib/locale";

export function formatPrice(value: number, locale: AppLocale): string {
  return new Intl.NumberFormat(localeToIntl(locale), {
    style: "currency",
    currency: CURRENCY,
    minimumFractionDigits: Number.isInteger(value) ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(value);
}

export function formatDate(iso: string | undefined, locale: AppLocale, opts?: Intl.DateTimeFormatOptions): string {
  if (!iso) return "";
  const d = new Date(iso.length === 10 ? iso + "T12:00:00" : iso);
  if (Number.isNaN(d.getTime())) return iso;
  return new Intl.DateTimeFormat(localeToIntl(locale), opts ?? { day: "numeric", month: "long", year: "numeric" }).format(d);
}

export function formatDateRange(start: string | undefined, end: string | undefined, locale: AppLocale): string {
  if (!start) return "";
  if (!end || end === start) return formatDate(start, locale);
  const short: Intl.DateTimeFormatOptions = { day: "numeric", month: "short" };
  return `${formatDate(start, locale, short)} – ${formatDate(end, locale, { ...short, year: "numeric" })}`;
}
