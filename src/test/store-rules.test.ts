import { describe, it, expect } from "vitest";
import { calculate, validateFile, MAX_FILE_SIZE, canCollect, productionEstimate } from "@/lib/store/model";
describe("Schizo store rules", () => {
  const shirt = {
    price: 85000, wholesale_price: 65000, minimum: 1, kind: "shirt", size_extra: 10000,
    variants: [{ label: "Depan A4 satu sisi", price: 0 }, { label: "Depan A3 + belakang logo", price: 20000 }],
  };
  it("charges retail shirts for 1–11 pcs", () => {
    expect(calculate(shirt, 1, 0).total).toBe(85000);
    expect(calculate(shirt, 11, 0).total).toBe(935000);
  });
  it("charges wholesale shirts from 12 pcs per piece", () => expect(calculate(shirt, 12, 0).total).toBe(780000));
  it("adds Rp20.000 per A3/back print", () => expect(calculate(shirt, 12, 1).total).toBe(1020000));
  it("charges no size extra for S/M/L/XL", () => {
    for (const size of ["S", "M", "L", "XL"]) expect(calculate(shirt, 1, 0, size).total).toBe(85000);
  });
  it("adds Rp10.000 per XXL/XXXL and combines print extras", () => {
    for (const size of ["XXL", "XXXL"]) {
      expect(calculate(shirt, 1, 0, size).total).toBe(95000);
      expect(calculate(shirt, 12, 1, size).total).toBe(1140000);
    }
  });
  it("enforces minimum 1 pcs", () => expect(() => calculate(shirt, 0, 0)).toThrow());
  const cap = { price: 45000, wholesale_price: 35000, minimum: 1, variants: [] };
  it("charges Rp45.000 retail caps", () => expect(calculate(cap, 11, 0).total).toBe(495000));
  it("charges Rp35.000 wholesale caps", () => expect(calculate(cap, 12, 0).total).toBe(420000));
  const mug = { price: 25000, wholesale_price: 15000, minimum: 1, variants: [{ label: "Tanpa box", price: 0 }, { label: "Box putih", price: 5000 }] };
  it("charges Rp25.000 retail mugs", () => expect(calculate(mug, 11, 0).total).toBe(275000));
  it("charges Rp15.000 wholesale mugs", () => expect(calculate(mug, 12, 0).total).toBe(180000));
  it("adds Rp5.000 per white box", () => expect(calculate(mug, 12, 1).total).toBe(240000));
  it("estimates 2–3 days for 1 pcs", () => expect(productionEstimate(1)).toBe("2–3"));
  it("estimates 4–5 days for 2–5 pcs", () => { for (const n of [2, 5]) expect(productionEstimate(n)).toBe("4–5"); });
  it("estimates 5–6 days for 6–11 pcs", () => { for (const n of [6, 11]) expect(productionEstimate(n)).toBe("5–6"); });
  it("estimates 7 days for 12+ pcs", () => { for (const n of [12, 100]) expect(productionEstimate(n)).toBe("7"); });
  it("does not invent prices for unpriced products", () =>
    expect(() => calculate({ price: null, minimum: 12, variants: [] }, 12, 0)).toThrow());
  it("rejects invalid variant indexes", () => expect(() => calculate(shirt, 12, 9)).toThrow());
  it("accepts JPG, PNG and PDF", () => {
    for (const type of ["image/jpeg", "image/png", "application/pdf"])
      expect(() => validateFile({ type, size: 100 })).not.toThrow();
  });
  it("enforces 50 MB maximum", () => {
    expect(MAX_FILE_SIZE).toBe(52428800);
    expect(() => validateFile({ type: "image/png", size: 52428800 })).not.toThrow();
    expect(() => validateFile({ type: "image/png", size: 52428801 })).toThrow();
  });
  it("rejects other file formats", () =>
    expect(() => validateFile({ type: "image/svg+xml", size: 100 })).toThrow());
  const paid = {
    payment_status: "LUNAS",
    delivery: "pickup",
    pickup_ready: true,
    picked_up_at: null,
    pickup_token: "unique-code",
  };
  it("allows matching ready paid workshop pickup", () =>
    expect(canCollect(paid, "unique-code")).toBe(true));
  it("blocks unpaid pickup", () =>
    expect(canCollect({ ...paid, payment_status: "BELUM LUNAS" }, "unique-code")).toBe(false));
  it("blocks expedition pickup", () =>
    expect(canCollect({ ...paid, delivery: "shipping" }, "unique-code")).toBe(false));
  it("blocks pickup before ready", () =>
    expect(canCollect({ ...paid, pickup_ready: false }, "unique-code")).toBe(false));
  it("blocks reused pickup", () =>
    expect(
      canCollect({ ...paid, picked_up_at: "2026-11-28", pickup_token: null }, "unique-code"),
    ).toBe(false));
  it("rejects mismatched QR", () => expect(canCollect(paid, "wrong-code")).toBe(false));
});
