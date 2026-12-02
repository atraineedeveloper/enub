import { describe, expect, test } from "bun:test";
import { paginationRange } from "./usePagination";

describe("paginationRange", () => {
  test("shows every page when there are few", () => {
    expect(paginationRange(1, 1)).toEqual([1]);
    expect(paginationRange(3, 7)).toEqual([1, 2, 3, 4, 5, 6, 7]);
  });
  test("collapses distant pages", () => {
    expect(paginationRange(1, 20)).toEqual([1, 2, "…", 20]);
    expect(paginationRange(10, 20)).toEqual([1, "…", 9, 10, 11, "…", 20]);
    expect(paginationRange(20, 20)).toEqual([1, "…", 19, 20]);
  });
});
