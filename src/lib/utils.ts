import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { BilingualText, Locale } from "@/types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function tText(value: BilingualText | undefined, locale: Locale): string {
  if (!value) return "";
  return value[locale] || value.en || "";
}

export function formatMoney(amount: number, symbol = "$"): string {
  return `${symbol}${amount.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
