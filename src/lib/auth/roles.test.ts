import { describe, expect, it } from "vitest";
import { can } from "./roles";

describe("role-based access", () => {
  it("sales staff can use the sales app but not the admin dashboard", () => {
    expect(can("sales_staff", "sales.access")).toBe(true);
    expect(can("sales_staff", "admin.access")).toBe(false);
  });

  it("store leader can open the admin dashboard and manage promos and knowledge", () => {
    expect(can("store_leader", "admin.access")).toBe(true);
    expect(can("store_leader", "promos.manage")).toBe(true);
    expect(can("store_leader", "knowledge.manage")).toBe(true);
  });

  it("store leader cannot import products or manage users", () => {
    expect(can("store_leader", "products.import")).toBe(false);
    expect(can("store_leader", "users.manage")).toBe(false);
  });

  it("admin can import products and manage users", () => {
    expect(can("admin", "products.import")).toBe(true);
    expect(can("admin", "users.manage")).toBe(true);
  });
});
