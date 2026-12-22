export interface PricingContacts {
  whatsapp: string;
  email: string;
}
export const contact: PricingContacts;
export function template(): string;
export function mount(
  root: HTMLElement | null,
  options?: { contacts?: PricingContacts }
): () => void;
