export interface PricingContacts {
  whatsapp: string;
  email: string;
}
export interface PricingCatalogEntry {
  id: string;
  label: string;
  title: string;
  intro: string;
  monthly?: boolean;
  unit: [string, number, number];
  plans: Array<Array<string | number>>;
  extras: Array<[string, number]>;
  note: string;
}
export const contact: PricingContacts;
export function template(items?: PricingCatalogEntry[]): string;
export function mount(
  root: HTMLElement | null,
  options?: { contacts?: PricingContacts; items?: PricingCatalogEntry[] }
): () => void;
