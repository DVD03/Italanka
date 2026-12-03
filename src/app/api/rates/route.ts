import { NextResponse } from "next/server";
import { CURRENCIES, FALLBACK_RATES } from "@/lib/currency";

// Live exchange rates (base EUR), refreshed every 6 hours.
export const revalidate = 21600;

export async function GET() {
  let rates: Record<string, number> = { ...FALLBACK_RATES };
  let live = false;
  try {
    const res = await fetch("https://open.er-api.com/v6/latest/EUR", { next: { revalidate: 21600 } });
    if (res.ok) {
      const json = (await res.json()) as { result?: string; rates?: Record<string, number> };
      if (json.result === "success" && json.rates) {
        for (const c of CURRENCIES) {
          const r = json.rates[c.code];
          if (typeof r === "number" && r > 0) rates[c.code] = r;
        }
        rates.EUR = 1;
        live = true;
      }
    }
  } catch {
    rates = { ...FALLBACK_RATES };
  }
  return NextResponse.json({ base: "EUR", rates, live, updatedAt: new Date().toISOString() });
}
