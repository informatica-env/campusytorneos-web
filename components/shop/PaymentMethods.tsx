"use client";

import type { PaymentMethod } from "@/types/commerce";
import PaymentIcon from "./PaymentIcon";
import { cn } from "@/lib/utils";

/** Selector de pasarela (Redsys, Bizum, seQura, transferencia...). */
export default function PaymentMethods({
  methods,
  value,
  onChange,
  name = "paymentMethod",
}: {
  methods: PaymentMethod[];
  value: string;
  onChange: (id: string) => void;
  name?: string;
}) {
  return (
    <div className="grid gap-2" role="radiogroup">
      {methods.map((m) => (
        <label
          key={m.id}
          className={cn(
            "flex cursor-pointer items-start gap-3 rounded-2xl border bg-white p-4 transition",
            value === m.id ? "border-brand ring-2 ring-brand/20" : "border-black/10 hover:border-black/30",
          )}
        >
          <input type="radio" name={name} value={m.id} checked={value === m.id} onChange={() => onChange(m.id)} className="mt-1 accent-brand" />
          <PaymentIcon kind={m.kind} className="mt-0.5 size-5 shrink-0 text-brand" />
          <span>
            <b className="block">{m.title}</b>
            {m.description && <span className="text-sm text-[#3d5671]">{m.description}</span>}
          </span>
        </label>
      ))}
    </div>
  );
}
