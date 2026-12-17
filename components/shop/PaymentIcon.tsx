import { CalendarClock, CreditCard, Landmark, Smartphone, Wallet } from "lucide-react";
import type { PaymentMethod } from "@/types/commerce";

export default function PaymentIcon({ kind, className }: { kind: PaymentMethod["kind"]; className?: string }) {
  const Icon = { card: CreditCard, bizum: Smartphone, financing: CalendarClock, transfer: Landmark, other: Wallet }[kind];
  return <Icon className={className ?? "size-5"} aria-hidden="true" />;
}
