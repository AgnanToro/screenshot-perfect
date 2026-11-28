import { describe, it, expect } from "vitest";
import { calculate, validateFile, MAX_FILE_SIZE, canCollect } from "@/lib/store/model";
describe("Schizo store rules", () => {
  const shirt = {
    price: 85000,
    minimum: 12,
    variants: [
      { label: "Depan A4 satu sisi", price: 0 },
      { label: "Depan A3 + belakang logo", price: 20000 },
    ],
  };
  it("charges Rp85.000 per shirt and Rp0 for A4", () =>
    expect(calculate(shirt, 12, 0)).toEqual({ subtotal: 1020000, extras: 0, total: 1020000 }));
  it("charges Rp20.000 per A3/back print", () =>
    expect(calculate(shirt, 12, 1).total).toBe(1260000));
  it("enforces 12-piece minimum", () =>
    expect(() => calculate(shirt, 11, 0)).toThrow("Minimum order 12 pcs"));
  it("charges Rp35.000 per trucker cap", () =>
    expect(calculate({ price: 35000, minimum: 12, variants: [] }, 12, 0).total).toBe(420000));
  it("charges Rp25.000 per mug plus Rp5.000 per white box", () =>
    expect(
      calculate(
        { price: 25000, minimum: 12, variants: [{ label: "Box putih", price: 5000 }] },
        12,
        0,
      ).total,
    ).toBe(360000));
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
