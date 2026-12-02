# ITALANKA ABRASIVES — B2B Industrial Storefront & Admin ERP

Complete multi-page Next.js App Router platform inspired by industrial-luxury Italian abrasive catalogs, enhanced with custom CAD/SVG studio renders, smooth Framer Motion interactions, Dark/Light themes, complete EN/IT bilingual support, and a real-time Admin ERP Dashboard.

## Design

Clean white theme with a single crimson accent (Tailwind `red-*` is remapped to the brand crimson in `tailwind.config.ts`). Shared animation helpers live in `src/components/motion/Motion.tsx`; the admin sidebar shows live badges for new orders and messages.

## Quick Start

```bash
npm install
npm run dev
```

Open `http://localhost:3000` for the Public Storefront and `http://localhost:3000/admin` for the Admin ERP Dashboard.

## Multi-Page Architecture

### Public Storefront Routes
- `/` — Full-screen animated industrial hero slider, KPI metrics, 8 solution division cards, flagship 3D products, partner strip, and technical grit/speed reference modal
- `/divisions` — All product divisions with product/SKU counts
- `/divisions/[slug]` — Division landing page: overview, stock stats, applications, products and related divisions
- `/products` — Searchable catalog with division filter pills, brand filter, sorting, 3D-tilted cards, and pagination
- `/products/[slug]` — Studio CAD/photo preview, technical parameters, and searchable B2B SKU box pricing table
- `/promotions` — Active trade campaigns with copyable discount codes (`PROBULK15`, `CERAMIC20`, `INOXCUT10`)
- `/about` — Competence lab heritage, high-resolution industrial bento gallery, and European safety compliance (`OSA`, `EN 12413`, `EN 13743`, `EN 13236`)
- `/contact` — Department channels and live B2B technical inquiry form synced with Admin ERP
- `/careers` — Open engineering/conversion positions and online application portal
- `/cart` & `/checkout` — Box-level B2B procurement cart, automatic volume tier discounts, Purchase Order vs. Official Proforma Quote submission, and printable order confirmation
- `/auth/signin` & `/auth/signup` — Trade account onboarding and Admin ERP authentication

### Admin ERP Dashboard Routes
- `/admin` — Executive KPIs, division box-inventory chart, low-stock SKU watch, and recent orders
- `/admin/products` — Catalog inventory list with instant visibility toggle and search
- `/admin/products/new` & `/admin/products/[id]` — Full-page bilingual product & multi-SKU matrix editor
- `/admin/categories` — Divisions: create/edit in a side panel, choose icon, reorder, show on home page (delete is blocked while products are linked)
- `/admin/promotions` — Trade promo code creation and activation controls
- `/admin/orders` — Orders list with status tabs, search, KPIs and CSV export
- `/admin/orders/[id]` — Order detail: one-click status workflow, payment status, tracking number, internal notes, activity timeline, printable invoice/quote (cancelling returns stock)
- `/admin/inquiries` — Contact Us inbox: search/filter, reply by email/phone/WhatsApp, status, internal notes, CSV export
- `/admin/settings` — Corporate branding, currency, VAT rate, contact channels, and demo DB reset
