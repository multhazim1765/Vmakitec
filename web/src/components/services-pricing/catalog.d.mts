export const tiers: string[];
export interface ServicePricingPlan extends Array<string | number> {}
export interface ServicePricingItem {
  id: string;
  label: string;
  title: string;
  intro: string;
  plans: ServicePricingPlan[];
  unit: [string, number, number];
  extras: [string, number][];
  note: string;
  monthly?: boolean;
}
export const catalog: ServicePricingItem[];
