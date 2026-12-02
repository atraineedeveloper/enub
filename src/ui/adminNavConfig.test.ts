import { describe, expect, test } from "bun:test";
import { ADMIN_NAV_ITEMS, adminNavGroupFor, searchAdminNav } from "./adminNavConfig";

describe("admin navigation config", () => {
  test("every route appears once", () => {
    const paths = ADMIN_NAV_ITEMS.map((item) => item.to);
    expect(new Set(paths).size).toBe(paths.length);
    expect(paths).toContain("/dashboard");
    expect(paths).toContain("/semesters");
  });
  test("resolves the group of nested routes", () => {
    expect(adminNavGroupFor("/workers")).toBe("Personal");
    expect(adminNavGroupFor("/workers/3/documents")).toBe("Personal");
    expect(adminNavGroupFor("/semesters/2")).toBe("Horarios");
    expect(adminNavGroupFor("/unknown")).toBeUndefined();
  });
  test("search ignores accents and matches keywords", () => {
    expect(searchAdminNav("academico").map((i) => i.to)).toContain("/subjects");
    expect(searchAdminNav("materias").map((i) => i.to)).toEqual(["/subjects"]);
    expect(searchAdminNav("").length).toBe(ADMIN_NAV_ITEMS.length);
    expect(searchAdminNav("zzz")).toEqual([]);
  });
});
