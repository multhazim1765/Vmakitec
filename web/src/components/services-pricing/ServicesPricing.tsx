"use client";

import { useEffect, useMemo, useRef } from "react";
import { mount, template } from "./pricing.mjs";

interface ServicesPricingProps {
  contacts?: {
    whatsapp: string;
    email: string;
  };
  initialCatalog?: Array<{
    id: string;
    label: string;
    title: string;
    intro: string;
    monthly?: boolean;
    unit: [string, number, number];
    plans: Array<Array<string | number>>;
    extras: Array<[string, number]>;
    note: string;
  }>;
}

/**
 * Dynamic DB-backed VMAKITEC Services & Pricing system with
 * interactive customization drawer, live INR estimates, and direct booking requests.
 * Falls back cleanly to the provided catalog only during initial render before hydration.
 */
export function ServicesPricing({
  contacts = { whatsapp: "919600244885", email: "vmakitec@gmail.com" },
  initialCatalog,
}: ServicesPricingProps) {
  const rootRef = useRef<HTMLElement>(null);
  const markup = useMemo(
    () => ({ __html: template(initialCatalog) }),
    [initialCatalog]
  );

  useEffect(() => {
    return mount(rootRef.current, { contacts, items: initialCatalog });
  }, [contacts, initialCatalog]);

  return (
    <section
      id="pricing"
      ref={rootRef}
      className="vp"
      aria-label="Services and pricing"
      dangerouslySetInnerHTML={markup}
    />
  );
}
