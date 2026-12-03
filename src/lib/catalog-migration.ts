import { DatabaseSchema, Promotion } from "@/types";
import { CATALOG_VERSION, CONTACT_VERSION, INITIAL_DB } from "./seed-data";

/** Ids of the temporary demo divisions/products that the real catalog replaces. */
const DEMO_CATEGORY_IDS = new Set([
  "cat-flap-discs",
  "cat-cutting-grinding",
  "cat-abrasive-belts",
  "cat-velcro-fibre-discs",
  "cat-non-woven",
  "cat-diamond-tools",
  "cat-mounted-flap",
  "cat-backing-pads",
]);
const DEMO_PRODUCT_IDS = new Set(
  Array.from({ length: 10 }, (_, i) => `prod-${i + 1}`)
);

/** Old demo promotions pointed at demo products; point them at real ones instead. */
const PROMO_RETARGET: Record<string, Partial<Promotion>> = {
  "promo-1": { highlightProductSlug: "ruote-lamellari-con-perno-al-corindone" },
  "promo-2": {
    applicableCategorySlug: undefined,
    highlightProductSlug: "x-tron-ceramico",
    title: { en: "20% Off Ceramic Abrasives", it: "20% di Sconto sugli Abrasivi Ceramici" },
    subtitle: {
      en: "Ceramic rings, fibre discs, belts and flap wheels",
      it: "Anelli, dischi fibrati, nastri e ruote lamellari ceramici",
    },
    description: {
      en: "Try our ceramic-grain abrasives on stainless steel and hard alloys with 20% off orders of 5+ boxes.",
      it: "Prova i nostri abrasivi a grana ceramica su acciaio inox e leghe dure con il 20% di sconto a partire da 5 scatole.",
    },
  },
  "promo-3": {
    applicableCategorySlug: "cutting-grinding",
    highlightProductSlug: "disco-da-taglio-super-blue-5",
    title: { en: "10% Off Cutting Discs", it: "10% di Sconto sui Dischi da Taglio" },
    subtitle: {
      en: "Flat and depressed-centre cutting discs",
      it: "Dischi da taglio piani e a centro depresso",
    },
  },
};

export function needsCatalogUpdate(data: DatabaseSchema): boolean {
  return (data.settings.catalogVersion ?? 0) < CATALOG_VERSION;
}

/**
 * Replaces the demo divisions and products with the real catalog (src/lib/catalog.json).
 * Anything an admin added themselves (other ids) is kept. Orders and inquiries are untouched.
 */
export function applyCatalogUpdate(data: DatabaseSchema): DatabaseSchema {
  const keptCategories = data.categories.filter(
    (c) => !DEMO_CATEGORY_IDS.has(c.id) && !INITIAL_DB.categories.some((n) => n.id === c.id)
  );
  const keptProducts = data.products.filter(
    (p) => !DEMO_PRODUCT_IDS.has(p.id) && !INITIAL_DB.products.some((n) => n.id === p.id)
  );
  const categories = [...structuredClone(INITIAL_DB.categories), ...keptCategories];
  const products = [...structuredClone(INITIAL_DB.products), ...keptProducts];
  const productSlugs = new Set(products.map((p) => p.slug));
  const categorySlugs = new Set(categories.map((c) => c.slug));

  const promotions = data.promotions.map((promo) => {
    const next: Promotion = { ...promo, ...(PROMO_RETARGET[promo.id] ?? {}) };
    if (next.applicableCategorySlug && !categorySlugs.has(next.applicableCategorySlug)) {
      delete next.applicableCategorySlug;
    }
    if (next.highlightProductSlug && !productSlugs.has(next.highlightProductSlug)) {
      delete next.highlightProductSlug;
    }
    if (next.applicableCategorySlug === undefined) delete next.applicableCategorySlug;
    return next;
  });

  const settings = { ...data.settings, catalogVersion: CATALOG_VERSION };
  // The real price list is in euro.
  if (settings.currencySymbol === "$") {
    settings.currencySymbol = "€";
    settings.currencyCode = "EUR";
  }

  return { ...data, settings, categories, products, promotions };
}

const CONTACT_FIELDS = ["phonePrimary", "phoneLandline", "phoneWhatsapp", "headquartersAddress", "warehouseAddress"] as const;

export function needsContactUpdate(data: DatabaseSchema): boolean {
  return (data.settings.contactVersion ?? 0) < CONTACT_VERSION;
}

/** Applies the real company phone numbers and addresses once (admin can edit them afterwards). */
export function applyContactUpdate(data: DatabaseSchema): DatabaseSchema {
  const settings = { ...data.settings, contactVersion: CONTACT_VERSION };
  for (const key of CONTACT_FIELDS) {
    const value = INITIAL_DB.settings[key];
    if (value !== undefined) (settings as Record<string, unknown>)[key] = value;
  }
  return { ...data, settings };
}
