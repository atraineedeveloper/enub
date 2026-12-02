import type { DateOfAdmissionInput, SustenancePlazaInput } from "../../types/workerMutation";

// Format checks are advisory: records may be saved incomplete and resumed
// later. Only fields the database requires (name, RFC) and the existing
// required fields block saving; these helpers only produce warnings.

const RFC_PATTERN = /^[A-ZÑ&]{3,4}\d{6}[A-Z0-9]{3}$/;

export function rfcWarning(value?: string | null): string | undefined {
  const rfc = (value ?? "").trim().toUpperCase();
  if (!rfc) return undefined;
  if (!RFC_PATTERN.test(rfc)) return "El RFC no parece válido: deben ser 4 letras, 6 dígitos de fecha (AAMMDD) y 3 de homoclave. Puedes guardar y corregirlo después.";
  return undefined;
}

export function phoneWarning(value?: string | null): string | undefined {
  const digits = (value ?? "").replace(/\D/g, "");
  if (!digits) return "Recomendado. Puedes guardar sin teléfono y agregarlo después.";
  if (digits.length !== 10) return "El teléfono suele tener 10 dígitos. Revisa si falta o sobra alguno.";
  return undefined;
}

export function postCodeWarning(value?: string | null): string | undefined {
  const cp = (value ?? "").trim();
  if (cp && !/^\d{5}$/.test(cp)) return "El código postal suele tener 5 dígitos.";
  return undefined;
}

export function emailWarning(value?: string | null): string | undefined {
  const email = (value ?? "").trim();
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return "Revisa el formato del correo, por ejemplo nombre@dominio.mx.";
  return undefined;
}

// Mirrors services/workerRelationValidation.ts so row problems show next to
// the row instead of as a server error after submitting.
export function plazaRowError(plazas: SustenancePlazaInput[] | undefined, index: number): string | undefined {
  const row = plazas?.[index];
  if (!row) return undefined;
  const sustenance = row.sustenance?.trim() ?? "";
  const key = row.payment_key?.trim() ?? "";
  const plaza = row.plaza?.trim() ?? "";
  if (!sustenance && !key && !plaza) return undefined;
  if (!sustenance || !key || !plaza) return "Completa sostenimiento, clave de pago y plaza, o deja la fila vacía.";
  const repeated = (plazas ?? []).slice(0, index).some((other) => (other.payment_key?.trim() ?? "") === key);
  if (repeated) return "Esta clave de pago ya está en otra plaza.";
  return undefined;
}

export function admissionRowError(admissions: DateOfAdmissionInput[] | undefined, index: number): string | undefined {
  const row = admissions?.[index];
  if (!row) return undefined;
  const type = row.type?.trim() ?? "";
  const date = row.date_of_admission?.trim() ?? "";
  if (!type && !date) return undefined;
  if (!type || !date) return "Elige el tipo y la fecha, o deja la fila vacía.";
  const repeated = (admissions ?? []).slice(0, index).some((other) => (other.type?.trim().toUpperCase() ?? "") === type.toUpperCase());
  if (repeated) return "Este tipo de admisión ya está registrado.";
  return undefined;
}

export function seniorityLabel(date?: string | null, today: Date = new Date()): string {
  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return "";
  const [y, m, d] = date.split("-").map(Number);
  let months = (today.getFullYear() - y) * 12 + (today.getMonth() + 1 - m);
  if (today.getDate() < d) months -= 1;
  if (months < 0) return "Fecha futura";
  const years = Math.floor(months / 12);
  const rest = months % 12;
  const parts: string[] = [];
  if (years) parts.push(`${years} ${years === 1 ? "año" : "años"}`);
  if (rest || !years) parts.push(`${rest} ${rest === 1 ? "mes" : "meses"}`);
  return parts.join(", ");
}

export function workerInitials(name?: string | null): string {
  const words = (name ?? "").trim().split(/\s+/).filter(Boolean);
  return words.slice(0, 2).map((w) => w[0]!.toUpperCase()).join("");
}

export function countDirtyFields(dirty: unknown): number {
  if (!dirty || typeof dirty !== "object") return dirty ? 1 : 0;
  return Object.values(dirty).reduce<number>((sum, value) => sum + (typeof value === "object" && value !== null ? (countDirtyFields(value) ? 1 : 0) : value ? 1 : 0), 0);
}
