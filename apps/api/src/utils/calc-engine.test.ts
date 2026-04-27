import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { calculateInvoiceTotals } from "./calc-engine";

describe("calculateInvoiceTotals", () => {
  it("applies percentage discount before GST", () => {
    const result = calculateInvoiceTotals([
      {
        name: "Meal plan",
        unitPriceMinor: 10000,
        quantity: 2,
        discountType: "percentage",
        discountValue: 1000,
        gstRateBps: 1800
      }
    ]);

    assert.equal(result.subtotalMinor, 20000);
    assert.equal(result.discountMinor, 2000);
    assert.equal(result.taxableMinor, 18000);
    assert.equal(result.taxMinor, 3240);
    assert.equal(result.totalMinor, 21240);
  });

  it("applies fixed discount before GST", () => {
    const result = calculateInvoiceTotals([
      {
        name: "Consulting",
        unitPriceMinor: 7500,
        quantity: 1,
        discountType: "fixed",
        discountValue: 500,
        gstRateBps: 1800
      }
    ]);

    assert.equal(result.subtotalMinor, 7500);
    assert.equal(result.discountMinor, 500);
    assert.equal(result.taxableMinor, 7000);
    assert.equal(result.taxMinor, 1260);
    assert.equal(result.totalMinor, 8260);
  });

  it("clamps discount at the line subtotal", () => {
    const result = calculateInvoiceTotals([
      {
        name: "Starter kit",
        unitPriceMinor: 5000,
        quantity: 1,
        discountType: "fixed",
        discountValue: 6000,
        gstRateBps: 1800
      }
    ]);

    assert.equal(result.discountMinor, 5000);
    assert.equal(result.taxableMinor, 0);
    assert.equal(result.taxMinor, 0);
    assert.equal(result.totalMinor, 0);
  });

  it("rounds only after aggregating invoice totals", () => {
    const result = calculateInvoiceTotals([
      {
        name: "Fractional A",
        unitPriceMinor: 101,
        quantity: 0.333
      },
      {
        name: "Fractional B",
        unitPriceMinor: 101,
        quantity: 0.333
      }
    ]);

    assert.equal(result.lineItems[0]?.totalMinor, 34);
    assert.equal(result.lineItems[1]?.totalMinor, 34);
    assert.equal(result.totalMinor, 67);
  });

  it("aggregates multiple items with mixed discount types", () => {
    const result = calculateInvoiceTotals([
      {
        name: "Breakfast",
        unitPriceMinor: 10000,
        quantity: 1,
        discountType: "percentage",
        discountValue: 1000,
        gstRateBps: 500
      },
      {
        name: "Lunch",
        unitPriceMinor: 20000,
        quantity: 2,
        discountType: "fixed",
        discountValue: 1000,
        gstRateBps: 1200
      }
    ]);

    assert.equal(result.subtotalMinor, 50000);
    assert.equal(result.discountMinor, 2000);
    assert.equal(result.taxableMinor, 48000);
    assert.equal(result.taxMinor, 5130);
    assert.equal(result.totalMinor, 53130);
  });

  it("rejects invalid quantity precision", () => {
    assert.throws(
      () =>
        calculateInvoiceTotals([
          {
            name: "Invalid",
            unitPriceMinor: 100,
            quantity: 1.1234
          }
        ]),
      /quantity supports up to 3 decimal places/
    );
  });
});
