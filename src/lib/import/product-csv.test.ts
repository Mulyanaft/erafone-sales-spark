import { describe, expect, it } from "vitest";
import { parseProductCsv } from "./product-csv";

const HEADER = "sku,nama,merek,kategori,harga,stok,warna,highlight";

describe("product CSV import", () => {
  it("rejects a file missing required columns", () => {
    const res = parseProductCsv("sku,nama\nA,B");
    expect(res.headerError).toContain("kategori");
  });

  it("accepts a valid row", () => {
    const res = parseProductCsv(`${HEADER}\nX-1,Nama,Merek,Smartphone,2500000,10,Hitam,Bagus`);
    expect(res.rows[0]?.errors).toEqual([]);
    expect(res.rows[0]?.harga).toBe(2500000);
  });

  it("flags duplicate SKU and invalid category", () => {
    const res = parseProductCsv(`${HEADER}\nX-1,A,M,Smartphone,100,1,,\nX-1,B,M,Kulkas,100,1,,`);
    expect(res.rows[1]?.errors).toContain("SKU duplikat");
    expect(res.rows[1]?.errors).toContain("Kategori tidak valid");
  });
});
