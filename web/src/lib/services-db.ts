import type { RowDataPacket } from "mysql2/promise";
import { getPool, isDatabaseConfigured } from "./db";

export interface DbServiceFeature {
  id: number;
  text: string;
  isIncluded: boolean;
  sortOrder: number;
}

export interface DbServicePackage {
  id: number;
  serviceId: number;
  name: string;
  tierKey: string;
  priceInr: number;
  billingType: "one-time" | "monthly";
  scopeLine: string;
  revisions: string | null;
  supportDuration: string | null;
  deliveryTimeline: string | null;
  isRecommended: boolean;
  isCustomQuote: boolean;
  sortOrder: number;
  status: "draft" | "published" | "archived";
  features: DbServiceFeature[];
}

export interface DbServiceAddon {
  id: number;
  serviceId: number;
  addonKey: string;
  name: string;
  description: string | null;
  priceInr: number;
  pricingUnit: string;
  inputType: "checkbox" | "quantity";
  minQty: number;
  maxQty: number;
  defaultQty: number;
  isEnabled: boolean;
  sortOrder: number;
}

export interface DbServiceItem {
  id: number;
  slug: string;
  title: string;
  shortLabel: string;
  category: string;
  shortDescription: string;
  description: string;
  startingPrice: string;
  icon: string | null;
  imageUrl: string | null;
  timeline: string | null;
  notes: string;
  unitLabel: string;
  unitPriceInr: number;
  unitMaxQty: number;
  isMonthly: boolean;
  seoTitle: string | null;
  seoDescription: string | null;
  isFeatured: boolean;
  sortOrder: number;
  status: "draft" | "published" | "archived";
  packages: DbServicePackage[];
  addons: DbServiceAddon[];
  updatedAt?: string;
}

export interface DbServicePageContent {
  eyebrow: string;
  heroHeading: string;
  heroDescription: string;
  customHeading: string;
  customDescription: string;
  customCtaLabel: string;
  pricingDisclaimer: string;
  seoTitle: string;
  seoDescription: string;
}

export const DEFAULT_SERVICE_PAGE_CONTENT: DbServicePageContent = {
  eyebrow: "SERVICES / CAPABILITIES",
  heroHeading: "Built around your business",
  heroDescription:
    "Transparent starting rates in INR across all service categories. Customize any package or build a tailored brief before you request a written quote.",
  customHeading: "Need a different scope?",
  customDescription: "Combine services or tell us what you want to build.",
  customCtaLabel: "Build a custom brief",
  pricingDisclaimer:
    "All rates in INR. Applicable taxes and third-party fees are extra. We confirm the scope and final price in writing before work starts.",
  seoTitle: "Services & Pricing",
  seoDescription:
    "Explore customizable service packages in INR across websites, e-commerce, mobile apps, web apps, AI, automation, data analytics, UI/UX, 3D archviz, branding, and maintenance.",
};

export async function getServicePageContent(): Promise<DbServicePageContent> {
  if (!isDatabaseConfigured()) return DEFAULT_SERVICE_PAGE_CONTENT;
  try {
    const [rows] = await getPool().query<RowDataPacket[]>(
      "SELECT * FROM service_page_content WHERE id = 1 LIMIT 1"
    );
    if (!rows.length) return DEFAULT_SERVICE_PAGE_CONTENT;
    const r = rows[0];
    return {
      eyebrow: String(r.eyebrow || DEFAULT_SERVICE_PAGE_CONTENT.eyebrow),
      heroHeading: String(r.hero_heading || DEFAULT_SERVICE_PAGE_CONTENT.heroHeading),
      heroDescription: String(r.hero_description || DEFAULT_SERVICE_PAGE_CONTENT.heroDescription),
      customHeading: String(r.custom_heading || DEFAULT_SERVICE_PAGE_CONTENT.customHeading),
      customDescription: String(r.custom_description || DEFAULT_SERVICE_PAGE_CONTENT.customDescription),
      customCtaLabel: String(r.custom_cta_label || DEFAULT_SERVICE_PAGE_CONTENT.customCtaLabel),
      pricingDisclaimer: String(r.pricing_disclaimer || DEFAULT_SERVICE_PAGE_CONTENT.pricingDisclaimer),
      seoTitle: String(r.seo_title || DEFAULT_SERVICE_PAGE_CONTENT.seoTitle),
      seoDescription: String(r.seo_description || DEFAULT_SERVICE_PAGE_CONTENT.seoDescription),
    };
  } catch {
    return DEFAULT_SERVICE_PAGE_CONTENT;
  }
}

export async function loadServicesCatalog(options?: {
  includeAll?: boolean;
}): Promise<DbServiceItem[]> {
  if (!isDatabaseConfigured()) {
    throw new Error("Database is not configured.");
  }
  const pool = getPool();
  const includeAll = Boolean(options?.includeAll);

  const [serviceRows] = await pool.query<RowDataPacket[]>(
    `SELECT * FROM services
     ${includeAll ? "" : "WHERE status = 'published' AND is_published = 1"}
     ORDER BY sort_order ASC, id ASC`
  );
  if (!serviceRows.length) return [];

  const serviceIds = serviceRows.map((s) => Number(s.id));
  const ph = serviceIds.map(() => "?").join(",");

  const [[pkgRows], [addonRows]] = await Promise.all([
    pool.query<RowDataPacket[]>(
      `SELECT * FROM service_packages
       WHERE service_id IN (${ph})
       ${includeAll ? "" : "AND status = 'published'"}
       ORDER BY sort_order ASC, id ASC`,
      serviceIds
    ),
    pool.query<RowDataPacket[]>(
      `SELECT * FROM service_addons
       WHERE service_id IN (${ph})
       ${includeAll ? "" : "AND is_enabled = 1"}
       ORDER BY sort_order ASC, id ASC`,
      serviceIds
    ),
  ]);

  const pkgIds = pkgRows.map((p) => Number(p.id));
  let featureRows: RowDataPacket[] = [];
  if (pkgIds.length > 0) {
    const fph = pkgIds.map(() => "?").join(",");
    const [fRows] = await pool.query<RowDataPacket[]>(
      `SELECT * FROM service_package_features
       WHERE package_id IN (${fph})
       ORDER BY sort_order ASC, id ASC`,
      pkgIds
    );
    featureRows = fRows;
  }

  const featuresByPkg = new Map<number, DbServiceFeature[]>();
  for (const f of featureRows) {
    const pid = Number(f.package_id);
    if (!featuresByPkg.has(pid)) featuresByPkg.set(pid, []);
    featuresByPkg.get(pid)!.push({
      id: Number(f.id),
      text: String(f.feature_text),
      isIncluded: Boolean(f.is_included),
      sortOrder: Number(f.sort_order),
    });
  }

  const pkgsByService = new Map<number, DbServicePackage[]>();
  for (const p of pkgRows) {
    const sid = Number(p.service_id);
    if (!pkgsByService.has(sid)) pkgsByService.set(sid, []);
    pkgsByService.get(sid)!.push({
      id: Number(p.id),
      serviceId: sid,
      name: String(p.name),
      tierKey: String(p.tier_key || ""),
      priceInr: Number(p.price_inr),
      billingType: p.billing_type === "monthly" ? "monthly" : "one-time",
      scopeLine: String(p.scope_line),
      revisions: p.revisions ? String(p.revisions) : null,
      supportDuration: p.support_duration ? String(p.support_duration) : null,
      deliveryTimeline: p.delivery_timeline ? String(p.delivery_timeline) : null,
      isRecommended: Boolean(p.is_recommended),
      isCustomQuote: Boolean(p.is_custom_quote),
      sortOrder: Number(p.sort_order),
      status: (p.status as "draft" | "published" | "archived") || "published",
      features: featuresByPkg.get(Number(p.id)) || [],
    });
  }

  const addonsByService = new Map<number, DbServiceAddon[]>();
  for (const a of addonRows) {
    const sid = Number(a.service_id);
    if (!addonsByService.has(sid)) addonsByService.set(sid, []);
    addonsByService.get(sid)!.push({
      id: Number(a.id),
      serviceId: sid,
      addonKey: String(a.addon_key || ""),
      name: String(a.name),
      description: a.description ? String(a.description) : null,
      priceInr: Number(a.price_inr),
      pricingUnit: String(a.pricing_unit || "flat"),
      inputType: a.input_type === "quantity" ? "quantity" : "checkbox",
      minQty: Number(a.min_qty || 0),
      maxQty: Number(a.max_qty || 1),
      defaultQty: Number(a.default_qty || 0),
      isEnabled: Boolean(a.is_enabled),
      sortOrder: Number(a.sort_order),
    });
  }

  return serviceRows.map((s) => {
    const id = Number(s.id);
    return {
      id,
      slug: String(s.slug),
      title: String(s.title),
      shortLabel: String(s.short_label || s.title),
      category: String(s.category || s.short_label || "Services"),
      shortDescription: String(s.short_description || ""),
      description: String(s.description || s.short_description || ""),
      startingPrice: String(s.starting_price || ""),
      icon: s.icon ? String(s.icon) : null,
      imageUrl: s.image_url ? String(s.image_url) : null,
      timeline: s.timeline ? String(s.timeline) : null,
      notes: String(s.notes || ""),
      unitLabel: String(s.unit_label || "Extra unit"),
      unitPriceInr: Number(s.unit_price_inr || 0),
      unitMaxQty: Number(s.unit_max_qty || 0),
      isMonthly: Boolean(s.is_monthly),
      seoTitle: s.seo_title ? String(s.seo_title) : null,
      seoDescription: s.seo_description ? String(s.seo_description) : null,
      isFeatured: Boolean(s.is_featured),
      sortOrder: Number(s.sort_order || 0),
      status: (s.status as "draft" | "published" | "archived") || "published",
      packages: pkgsByService.get(id) || [],
      addons: addonsByService.get(id) || [],
      updatedAt: s.updated_at ? String(s.updated_at) : undefined,
    };
  });
}

/**
 * Converts DB catalog items into the shape consumed by ServicesPricing
 * so existing styling, tabs, drawer, Next/Prev bar, and booking flow work seamlessly.
 */
export function toLegacyCatalogShape(items: DbServiceItem[]) {
  return items.map((s) => ({
    id: s.slug,
    dbId: s.id,
    label: s.shortLabel,
    title: s.title,
    intro: s.shortDescription,
    monthly: s.isMonthly,
    unit: [s.unitLabel, s.unitPriceInr, s.unitMaxQty] as [string, number, number],
    plans: s.packages.map((p) => [
      p.priceInr,
      p.scopeLine,
      ...p.features.filter((f) => f.isIncluded).map((f) => f.text),
    ]),
    packageMeta: s.packages.map((p) => ({
      id: p.id,
      name: p.name,
      tierKey: p.tierKey,
      isRecommended: p.isRecommended,
      billingType: p.billingType,
    })),
    extras: s.addons.map((a) => [a.name, a.priceInr] as [string, number]),
    note: s.notes,
  }));
}
