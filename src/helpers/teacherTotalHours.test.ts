import { describe, expect, test } from "bun:test";
import { displayedTeacherTotalHours } from "./teacherTotalHours";

describe("displayedTeacherTotalHours", () => {
  test("full-time load keeps the institutional block", () => {
    expect(displayedTeacherTotalHours(40)).toBe(40);
  });
  test("part-time loads show only scheduled hours", () => {
    // 8 h teaching + 2 h activity + base 2 -> 10, not 12
    expect(displayedTeacherTotalHours(12)).toBe(10);
    expect(displayedTeacherTotalHours(24)).toBe(22);
  });
  test("no scheduled hours shows 0", () => {
    expect(displayedTeacherTotalHours(2)).toBe(0);
  });
});
