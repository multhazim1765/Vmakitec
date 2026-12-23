import assert from "node:assert/strict";
import test from "node:test";
import { catalog } from "../../src/components/services-pricing/catalog.mjs";
import { calculate } from "../../src/components/services-pricing/pricing.mjs";

test("catalog has 11 categories and 33 plans", () => {
  assert.equal(catalog.length, 11);
  const totalPlans = catalog.reduce((sum, item) => sum + item.plans.length, 0);
  assert.equal(totalPlans, 33);
});

test("Websites Growth + 2 extra pages + copywriting equals ₹71,000", () => {
  const web = catalog.find((c) => c.id === "web");
  assert.ok(web, "web service should exist");
  const result = calculate(web, 1, 2, [1]);
  assert.ok(result);
  assert.equal(result.base, 55000);
  assert.equal(result.units, 7000);
  assert.equal(result.extraTotal, 9000);
  assert.equal(result.total, 71000);
  assert.equal(result.monthly, false);
});

test("custom tier returns null instead of zero", () => {
  const web = catalog.find((c) => c.id === "web");
  assert.equal(calculate(web, -1, 0, []), null);
});

test("invalid quantities and extras are rejected", () => {
  const web = catalog.find((c) => c.id === "web");
  assert.throws(() => calculate(web, 0, -1, []), RangeError);
  assert.throws(() => calculate(web, 0, 1.5, []), RangeError);
  assert.throws(() => calculate(web, 0, web.unit[2] + 1, []), RangeError);
  assert.throws(() => calculate(web, 0, 0, [99]), RangeError);
});

test("all 11 services calculate valid non-negative totals for every tier", () => {
  for (const service of catalog) {
    for (let tier = 0; tier < service.plans.length; tier++) {
      const res = calculate(service, tier, 0, []);
      assert.ok(res);
      assert.ok(res.total > 0, `${service.id} tier ${tier} should be positive`);
      assert.equal(res.monthly, Boolean(service.monthly));
    }
  }
});
