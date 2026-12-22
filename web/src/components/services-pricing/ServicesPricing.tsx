"use client";

import { useEffect, useRef } from "react";
import { mount, template } from "./pricing.mjs";

const MARKUP = { __html: template() };

interface ServicesPricingProps {
  contacts?: {
    whatsapp: string;
    email: string;
  };
}

/**
 * 11-category, 33-package VMAKITEC Services & Pricing system with
 * interactive customization drawer, live INR estimates, and WhatsApp/email/copy drafts.
 */
export function ServicesPricing({
  contacts = { whatsapp: "919600244885", email: "vmakitec@gmail.com" },
}: ServicesPricingProps) {
  const rootRef = useRef<HTMLElement>(null);

  useEffect(() => {
    return mount(rootRef.current, { contacts });
  }, [contacts]);

  return (
    <section
      id="pricing"
      ref={rootRef}
      className="vp"
      aria-label="Services and pricing"
      dangerouslySetInnerHTML={MARKUP}
    />
  );
}
