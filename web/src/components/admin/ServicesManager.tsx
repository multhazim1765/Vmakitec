"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Archive, Check, Eye, EyeOff, Plus, RotateCcw, Save } from "lucide-react";

interface AdminFeature {
  id: number;
  text: string;
  isIncluded: boolean;
}

interface AdminPackage {
  id: number;
  name: string;
  priceInr: number;
  billingType: "one-time" | "monthly";
  scopeLine: string;
  isRecommended: boolean;
  status: "draft" | "published" | "archived";
  features: AdminFeature[];
}

interface AdminAddon {
  id: number;
  name: string;
  priceInr: number;
  pricingUnit: string;
  isEnabled: boolean;
}

interface AdminService {
  id: number;
  slug: string;
  title: string;
  shortLabel: string;
  category: string;
  shortDescription: string;
  notes: string;
  unitLabel: string;
  unitPriceInr: number;
  unitMaxQty: number;
  isMonthly: boolean;
  status: "draft" | "published" | "archived";
  startingPrice: string;
  sortOrder: number;
  packages: AdminPackage[];
  addons: AdminAddon[];
}

export function ServicesManager({
  initialTab = "services",
}: {
  initialTab?: "services" | "pricing" | "customizations";
}) {
  const [services, setServices] = useState<AdminService[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showCreate, setShowCreate] = useState(false);

  // Create form
  const [newTitle, setNewTitle] = useState("");
  const [newSlug, setNewSlug] = useState("");
  const [newLabel, setNewLabel] = useState("");
  const [newIntro, setNewIntro] = useState("");
  const [newPrice, setNewPrice] = useState("25000");

  // New addon form
  const [addonName, setAddonName] = useState("");
  const [addonPrice, setAddonPrice] = useState("5000");

  // Package price edits
  const [pkgPrices, setPkgPrices] = useState<Record<number, string>>({});
  const [pkgScopes, setPkgScopes] = useState<Record<number, string>>({});

  const loadServices = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/services");
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Unable to load services");
      const list: AdminService[] = data.services || [];
      setServices(list);
      if (list.length > 0 && !selectedId) {
        setSelectedId(list[0].id);
      }
      const nextPrices: Record<number, string> = {};
      const nextScopes: Record<number, string> = {};
      for (const s of list) {
        for (const p of s.packages) {
          nextPrices[p.id] = String(p.priceInr);
          nextScopes[p.id] = p.scopeLine;
        }
      }
      setPkgPrices(nextPrices);
      setPkgScopes(nextScopes);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load services.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadServices();
  }, []);

  const flash = (msg: string) => {
    setMessage(msg);
    setError(null);
    setTimeout(() => setMessage(null), 4000);
  };

  const handleCreateService = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    const res = await fetch("/api/admin/services", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: newTitle,
        slug: newSlug,
        shortLabel: newLabel,
        shortDescription: newIntro,
        startingPriceInr: Number(newPrice) || 25000,
        status: "draft",
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Unable to create service.");
      return;
    }
    setNewTitle("");
    setNewSlug("");
    setNewLabel("");
    setNewIntro("");
    setShowCreate(false);
    setSelectedId(data.id);
    flash("Draft service created. Publish it when ready to show on /services.");
    loadServices();
  };

  const updateServiceStatus = async (id: number, status: "draft" | "published" | "archived") => {
    const res = await fetch("/api/admin/services", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    if (!res.ok) {
      setError("Unable to update service status.");
      return;
    }
    flash(`Service marked as ${status}. Public /services updated.`);
    loadServices();
  };

  const savePackage = async (pkg: AdminPackage) => {
    const price = Number(pkgPrices[pkg.id]);
    const scope = pkgScopes[pkg.id] ?? pkg.scopeLine;
    if (!Number.isInteger(price) || price < 0) {
      setError("Enter a valid non-negative INR price.");
      return;
    }
    const res = await fetch("/api/admin/packages", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: pkg.id, priceInr: price, scopeLine: scope }),
    });
    if (!res.ok) {
      setError("Unable to save package.");
      return;
    }
    flash(`${pkg.name} package updated to ₹${price.toLocaleString("en-IN")}. Live on /services.`);
    loadServices();
  };

  const addAddon = async (e: FormEvent, serviceId: number) => {
    e.preventDefault();
    const res = await fetch("/api/admin/addons", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        serviceId,
        name: addonName,
        priceInr: Number(addonPrice) || 0,
      }),
    });
    if (!res.ok) {
      setError("Unable to add customization option.");
      return;
    }
    setAddonName("");
    setAddonPrice("5000");
    flash("Customization option added. Live on /services.");
    loadServices();
  };

  const toggleAddon = async (addon: AdminAddon) => {
    const res = await fetch("/api/admin/addons", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: addon.id, isEnabled: !addon.isEnabled }),
    });
    if (!res.ok) {
      setError("Unable to update add-on.");
      return;
    }
    flash(`${addon.name} ${addon.isEnabled ? "disabled" : "enabled"}.`);
    loadServices();
  };

  const selected = services.find((s) => s.id === selectedId) || services[0] || null;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border border-divider bg-white p-4">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-forest">
            {initialTab === "pricing"
              ? "Pricing & Packages"
              : initialTab === "customizations"
                ? "Customization Options"
                : "Services Catalog"}
          </p>
          <p className="mt-1 text-xs text-secondary">
            Changes saved here publish directly to{" "}
            <a href="/services" target="_blank" className="text-ink underline">
              /services ↗
            </a>{" "}
            with no rebuild required.
          </p>
        </div>
        {initialTab === "services" && (
          <button
            type="button"
            onClick={() => setShowCreate((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-[4px] bg-carbon px-3.5 py-2 font-mono text-[11px] font-semibold uppercase tracking-[0.06em] text-lime hover:bg-forest hover:text-white"
          >
            <Plus className="h-3.5 w-3.5" /> New Service
          </button>
        )}
      </div>

      {message && (
        <div role="status" className="flex items-center gap-2 border border-forest bg-paper-secondary p-3 text-xs text-forest">
          <Check className="h-4 w-4" /> {message}
        </div>
      )}
      {error && (
        <div role="alert" className="border border-orange-accessible bg-white p-3 text-xs text-orange-accessible">
          {error}
        </div>
      )}

      {showCreate && (
        <form onSubmit={handleCreateService} className="grid grid-cols-1 gap-4 border border-divider bg-white p-5 sm:grid-cols-2">
          <h3 className="sm:col-span-2 font-medium text-ink">Create New Service (Draft)</h3>
          <input
            required
            value={newTitle}
            onChange={(e) => {
              setNewTitle(e.target.value);
              if (!newSlug) {
                setNewSlug(
                  e.target.value
                    .toLowerCase()
                    .replace(/[^a-z0-9]+/g, "-")
                    .replace(/^-|-$/g, "")
                );
              }
            }}
            placeholder="Service title (e.g. Cloud Audits)"
            className="rounded border border-divider bg-paper px-3 py-2 text-sm"
          />
          <input
            required
            value={newSlug}
            onChange={(e) => setNewSlug(e.target.value)}
            placeholder="url-slug"
            className="rounded border border-divider bg-paper px-3 py-2 font-mono text-xs"
          />
          <input
            required
            value={newLabel}
            onChange={(e) => setNewLabel(e.target.value)}
            placeholder="Short tab label (e.g. Cloud)"
            className="rounded border border-divider bg-paper px-3 py-2 text-sm"
          />
          <input
            required
            type="number"
            min="0"
            value={newPrice}
            onChange={(e) => setNewPrice(e.target.value)}
            placeholder="Starting price INR"
            className="rounded border border-divider bg-paper px-3 py-2 text-sm"
          />
          <textarea
            required
            rows={2}
            value={newIntro}
            onChange={(e) => setNewIntro(e.target.value)}
            placeholder="Short introduction shown on /services"
            className="sm:col-span-2 rounded border border-divider bg-paper px-3 py-2 text-sm"
          />
          <div className="sm:col-span-2 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowCreate(false)}
              className="rounded border border-divider px-4 py-2 text-xs"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded bg-lime px-4 py-2 font-mono text-xs font-semibold uppercase text-carbon"
            >
              Create Draft
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <div className="border border-divider bg-white p-8 text-sm text-secondary">
          Loading services from database...
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          {/* Services list */}
          <div className="divide-y divide-divider border border-divider bg-white">
            {services.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setSelectedId(s.id)}
                className={`flex w-full items-center justify-between px-4 py-3.5 text-left transition-colors ${
                  selected?.id === s.id ? "bg-paper-secondary" : "hover:bg-paper"
                }`}
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-ink">{s.title}</p>
                  <p className="font-mono text-[10px] text-secondary">
                    /{s.slug} · {s.packages.length} packages
                  </p>
                </div>
                <span
                  className={`shrink-0 rounded px-2 py-0.5 font-mono text-[10px] uppercase ${
                    s.status === "published"
                      ? "bg-carbon text-lime"
                      : s.status === "archived"
                        ? "border border-divider text-secondary"
                        : "bg-paper-secondary text-forest"
                  }`}
                >
                  {s.status}
                </span>
              </button>
            ))}
          </div>

          {/* Selected service editor */}
          {selected && (
            <div className="space-y-5 lg:col-span-2">
              <div className="border border-divider bg-white p-5">
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-divider pb-4">
                  <div>
                    <h2 className="text-lg font-semibold text-ink">{selected.title}</h2>
                    <p className="mt-1 text-xs text-secondary">{selected.shortDescription}</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {selected.status !== "published" && (
                      <button
                        type="button"
                        onClick={() => updateServiceStatus(selected.id, "published")}
                        className="inline-flex items-center gap-1 rounded bg-lime px-3 py-1.5 font-mono text-[10px] font-semibold uppercase text-carbon"
                      >
                        <Eye className="h-3.5 w-3.5" /> Publish
                      </button>
                    )}
                    {selected.status === "published" && (
                      <button
                        type="button"
                        onClick={() => updateServiceStatus(selected.id, "draft")}
                        className="inline-flex items-center gap-1 rounded border border-divider px-3 py-1.5 font-mono text-[10px] uppercase text-ink"
                      >
                        <EyeOff className="h-3.5 w-3.5" /> Unpublish
                      </button>
                    )}
                    {selected.status !== "archived" ? (
                      <button
                        type="button"
                        onClick={() => updateServiceStatus(selected.id, "archived")}
                        className="inline-flex items-center gap-1 rounded border border-divider px-3 py-1.5 font-mono text-[10px] uppercase text-secondary hover:text-ink"
                      >
                        <Archive className="h-3.5 w-3.5" /> Archive
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => updateServiceStatus(selected.id, "draft")}
                        className="inline-flex items-center gap-1 rounded border border-forest px-3 py-1.5 font-mono text-[10px] uppercase text-forest"
                      >
                        <RotateCcw className="h-3.5 w-3.5" /> Restore
                      </button>
                    )}
                  </div>
                </div>

                {/* Service Details (Services tab only) */}
                {initialTab === "services" && (
                  <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="rounded border border-divider bg-paper p-3.5">
                      <p className="font-mono text-[10px] uppercase text-secondary">URL Slug</p>
                      <p className="mt-1 font-mono text-sm text-ink">/{selected.slug}</p>
                    </div>
                    <div className="rounded border border-divider bg-paper p-3.5">
                      <p className="font-mono text-[10px] uppercase text-secondary">Starting Price</p>
                      <p className="mt-1 text-sm font-semibold text-ink">{selected.startingPrice || "Custom"}</p>
                    </div>
                    <div className="rounded border border-divider bg-paper p-3.5 sm:col-span-2">
                      <p className="font-mono text-[10px] uppercase text-secondary">Notes / Disclaimers</p>
                      <p className="mt-1 text-sm text-ink">{selected.notes || "—"}</p>
                    </div>
                    <div className="rounded border border-divider bg-paper p-3.5">
                      <p className="font-mono text-[10px] uppercase text-secondary">Packages Count</p>
                      <p className="mt-1 text-sm text-ink">{selected.packages.length} packages</p>
                    </div>
                    <div className="rounded border border-divider bg-paper p-3.5">
                      <p className="font-mono text-[10px] uppercase text-secondary">Add-ons Count</p>
                      <p className="mt-1 text-sm text-ink">{selected.addons.length} customization options</p>
                    </div>
                  </div>
                )}

                {/* Packages (Pricing tab only) */}
                {initialTab === "pricing" && (
                <div className="mt-5">
                  <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-secondary">
                    Packages &amp; Pricing (INR)
                  </p>
                  <div className="mt-3 space-y-3">
                    {selected.packages.map((pkg) => (
                      <div key={pkg.id} className="grid grid-cols-1 gap-3 rounded border border-divider bg-paper p-3.5 sm:grid-cols-12 sm:items-end">
                        <div className="sm:col-span-3">
                          <p className="text-sm font-semibold text-ink">
                            {pkg.name}
                            {pkg.isRecommended ? (
                              <span className="ml-1.5 rounded bg-carbon px-1.5 py-0.5 font-mono text-[9px] uppercase text-lime">
                                Rec
                              </span>
                            ) : null}
                          </p>
                          <p className="font-mono text-[10px] uppercase text-secondary">{pkg.billingType}</p>
                        </div>
                        <div className="sm:col-span-3">
                          <label className="block font-mono text-[10px] uppercase text-secondary">Price (₹)</label>
                          <input
                            type="number"
                            min="0"
                            value={pkgPrices[pkg.id] ?? String(pkg.priceInr)}
                            onChange={(e) => setPkgPrices({ ...pkgPrices, [pkg.id]: e.target.value })}
                            className="mt-1 w-full rounded border border-divider bg-white px-2.5 py-1.5 text-sm"
                          />
                        </div>
                        <div className="sm:col-span-4">
                          <label className="block font-mono text-[10px] uppercase text-secondary">Scope</label>
                          <input
                            type="text"
                            value={pkgScopes[pkg.id] ?? pkg.scopeLine}
                            onChange={(e) => setPkgScopes({ ...pkgScopes, [pkg.id]: e.target.value })}
                            className="mt-1 w-full rounded border border-divider bg-white px-2.5 py-1.5 text-sm"
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <button
                            type="button"
                            onClick={() => savePackage(pkg)}
                            className="inline-flex w-full items-center justify-center gap-1 rounded bg-carbon px-3 py-2 font-mono text-[10px] uppercase text-lime hover:bg-forest hover:text-white"
                          >
                            <Save className="h-3 w-3" /> Save
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
                )}

                {/* Add-ons (Customizations tab only) */}
                {initialTab === "customizations" && (
                <div className="mt-5">
                  <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-secondary">
                    Optional Customization Add-ons
                  </p>
                  <ul className="mt-3 divide-y divide-divider rounded border border-divider bg-paper">
                    {selected.addons.length === 0 ? (
                      <li className="p-3 text-xs text-secondary">No add-ons yet.</li>
                    ) : (
                      selected.addons.map((a) => (
                        <li key={a.id} className="flex items-center justify-between gap-3 px-3.5 py-2.5 text-sm">
                          <div>
                            <span className={a.isEnabled ? "text-ink" : "text-secondary line-through"}>
                              {a.name}
                            </span>
                            <span className="ml-2 font-mono text-xs text-secondary">
                              + ₹{a.priceInr.toLocaleString("en-IN")}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => toggleAddon(a)}
                            className="rounded border border-divider bg-white px-2.5 py-1 font-mono text-[10px] uppercase text-ink hover:border-ink"
                          >
                            {a.isEnabled ? "Disable" : "Enable"}
                          </button>
                        </li>
                      ))
                    )}
                  </ul>

                  <form onSubmit={(e) => addAddon(e, selected.id)} className="mt-3 flex flex-wrap gap-2">
                    <input
                      required
                      value={addonName}
                      onChange={(e) => setAddonName(e.target.value)}
                      placeholder="New add-on name"
                      className="flex-1 rounded border border-divider bg-paper px-3 py-2 text-sm"
                    />
                    <input
                      required
                      type="number"
                      min="0"
                      value={addonPrice}
                      onChange={(e) => setAddonPrice(e.target.value)}
                      placeholder="Price ₹"
                      className="w-28 rounded border border-divider bg-paper px-3 py-2 text-sm"
                    />
                    <button
                      type="submit"
                      className="rounded bg-lime px-4 py-2 font-mono text-[11px] font-semibold uppercase text-carbon"
                    >
                      + Add Option
                    </button>
                  </form>
                </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
