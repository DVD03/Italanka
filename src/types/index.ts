export type Locale = "en" | "it";

export interface BilingualText {
  en: string;
  it: string;
}

export type CategoryVisualStyle =
  | "crimson-disc"
  | "zirconia-blue"
  | "ceramic-amber"
  | "silicon-emerald"
  | "diamond-silver"
  | "nonwoven-copper"
  | "belt-titanium"
  | "pad-graphite";

export type ProductVisualVariant =
  | "flap-disc"
  | "cutting-wheel"
  | "sanding-belt"
  | "velcro-disc"
  | "fiber-disc"
  | "non-woven-wheel"
  | "diamond-blade"
  | "backing-pad";

export interface Category {
  id: string;
  slug: string;
  name: BilingualText;
  subtitle: BilingualText;
  description: BilingualText;
  visualStyle: CategoryVisualStyle;
  imageUrl?: string;
  featured: boolean;
  sortOrder: number;
}

export interface ProductSku {
  id: string;
  code: string;
  grit: string;
  dimensions: string;
  boxQty: number;
  unitLabel: string;
  unitPrice: number;
  stockBoxes: number;
}

export interface Product {
  id: string;
  slug: string;
  categoryId: string;
  categorySlug: string;
  name: BilingualText;
  shortDescription: BilingualText;
  description: BilingualText;
  brand: string;
  grainMaterial: BilingualText;
  backing: BilingualText;
  bondType: BilingualText;
  maxRpm: string;
  applications: string[];
  visualVariant: ProductVisualVariant;
  imageUrl?: string;
  badge?: string;
  featured: boolean;
  active: boolean;
  skus: ProductSku[];
  createdAt: string;
}

export interface Promotion {
  id: string;
  code: string;
  title: BilingualText;
  subtitle: BilingualText;
  description: BilingualText;
  discountPercent: number;
  minBoxes: number;
  validUntil: string;
  applicableCategorySlug?: string;
  highlightProductSlug?: string;
  badgeText: string;
  active: boolean;
}

export interface OrderItem {
  productId: string;
  productName: string;
  productSlug: string;
  skuId: string;
  skuCode: string;
  grit: string;
  dimensions: string;
  boxQty: number;
  boxesOrdered: number;
  unitPrice: number;
  lineTotal: number;
}

export type OrderStatus =
  | "pending"
  | "confirmed"
  | "processing"
  | "dispatched"
  | "completed"
  | "cancelled";

export type PaymentStatus = "unpaid" | "partial" | "paid";

export interface OrderStatusEvent {
  status: OrderStatus;
  at: string;
  note?: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  orderType: "purchase_order" | "quote_request";
  companyName: string;
  contactName: string;
  email: string;
  phone: string;
  vatNumber: string;
  shippingAddress: string;
  city: string;
  country: string;
  notes: string;
  promoCode?: string;
  subtotal: number;
  discountAmount: number;
  taxAmount: number;
  totalAmount: number;
  status: OrderStatus;
  items: OrderItem[];
  createdAt: string;
  /** Admin-only fields (optional so older records keep working) */
  adminNotes?: string;
  paymentStatus?: PaymentStatus;
  trackingNumber?: string;
  statusHistory?: OrderStatusEvent[];
  stockRestored?: boolean;
  updatedAt?: string;
}

export type InquiryStatus = "new" | "in_review" | "resolved";

export interface Inquiry {
  id: string;
  type: "contact" | "technical_consulting" | "career";
  name: string;
  company: string;
  email: string;
  phone: string;
  department: string;
  subject: string;
  message: string;
  roleApplied?: string;
  experienceYears?: string;
  status: InquiryStatus;
  adminNotes?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface CareerOpening {
  id: string;
  title: BilingualText;
  department: BilingualText;
  location: string;
  employmentType: string;
  summary: BilingualText;
  requirements: {
    en: string[];
    it: string[];
  };
  active: boolean;
}

export interface SiteSettings {
  companyName: string;
  legalName: string;
  tagline: BilingualText;
  vatId: string;
  emailSales: string;
  emailTech: string;
  emailAdmin: string;
  phonePrimary: string;
  phoneWhatsapp: string;
  headquartersAddress: string;
  warehouseAddress: string;
  currencySymbol: string;
  currencyCode: string;
  /** Which built-in product catalog this database was last updated to (see catalog-migration.ts). */
  catalogVersion?: number;
  /** Version of the built-in company contact details last applied (see catalog-migration.ts). */
  contactVersion?: number;
  /** Landline number shown next to the mobile number. */
  phoneLandline?: string;
  taxPercent: number;
  yearsExperience: string;
  catalogCodesCount: string;
  dispatchHours: string;
  isoStandard: string;
  announcementBanner: BilingualText;
}

export interface DatabaseSchema {
  settings: SiteSettings;
  categories: Category[];
  products: Product[];
  promotions: Promotion[];
  orders: Order[];
  inquiries: Inquiry[];
  careers: CareerOpening[];
}
