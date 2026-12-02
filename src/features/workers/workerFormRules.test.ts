import { describe, expect, test } from "bun:test";
import {
  admissionRowError,
  countDirtyFields,
  emailWarning,
  phoneWarning,
  plazaRowError,
  postCodeWarning,
  rfcWarning,
  seniorityLabel,
  workerInitials,
} from "./workerFormRules";

describe("worker form advisory rules", () => {
  test("RFC format only warns", () => {
    expect(rfcWarning("LOHM850312AB1")).toBeUndefined();
    expect(rfcWarning("lohm850312ab1")).toBeUndefined();
    expect(rfcWarning("ABC850312XY9")).toBeUndefined();
    expect(rfcWarning("LOHM8503")).toContain("no parece válido");
    expect(rfcWarning("")).toBeUndefined();
  });
  test("phone is recommended, not required", () => {
    expect(phoneWarning("")).toContain("Recomendado");
    expect(phoneWarning("961 123 4567")).toBeUndefined();
    expect(phoneWarning("96112")).toContain("10 dígitos");
  });
  test("post code and email warnings", () => {
    expect(postCodeWarning("29000")).toBeUndefined();
    expect(postCodeWarning("2900")).toBeDefined();
    expect(emailWarning("")).toBeUndefined();
    expect(emailWarning("a@b.mx")).toBeUndefined();
    expect(emailWarning("a@b")).toBeDefined();
  });
});

describe("relation rows mirror server validation", () => {
  test("plazas", () => {
    const rows = [
      { sustenance: "Estatal", payment_key: "E1", plaza: "P1" },
      { sustenance: "", payment_key: "", plaza: "" },
      { sustenance: "Federal", payment_key: "", plaza: "P2" },
      { sustenance: "Federal", payment_key: "E1", plaza: "P3" },
    ];
    expect(plazaRowError(rows, 0)).toBeUndefined();
    expect(plazaRowError(rows, 1)).toBeUndefined();
    expect(plazaRowError(rows, 2)).toContain("Completa");
    expect(plazaRowError(rows, 3)).toContain("ya está");
  });
  test("admissions", () => {
    const rows = [
      { type: "SEP", date_of_admission: "2008-09-01" },
      { type: "EDO", date_of_admission: "" },
      { type: "sep", date_of_admission: "2010-01-01" },
    ];
    expect(admissionRowError(rows, 0)).toBeUndefined();
    expect(admissionRowError(rows, 1)).toContain("tipo y la fecha");
    expect(admissionRowError(rows, 2)).toContain("ya está");
  });
});

describe("display helpers", () => {
  const today = new Date(2026, 11, 2);
  test("seniority", () => {
    expect(seniorityLabel("2008-09-01", today)).toBe("18 años, 3 meses");
    expect(seniorityLabel("2025-12-02", today)).toBe("1 año");
    expect(seniorityLabel("2026-11-15", today)).toBe("0 meses");
    expect(seniorityLabel("2027-01-01", today)).toBe("Fecha futura");
    expect(seniorityLabel("", today)).toBe("");
  });
  test("initials and dirty count", () => {
    expect(workerInitials("María Fernanda López")).toBe("MF");
    expect(workerInitials("")).toBe("");
    expect(countDirtyFields({ name: true, phone: false, sustenance_plazas: [{ plaza: true }], date_of_admissions: [{}] })).toBe(2);
  });
});
