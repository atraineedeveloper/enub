import styled, { css } from "styled-components";
import { cloneElement, isValidElement, useId, type ReactNode } from "react";

// Worker record form: a live ID card + section index on the left, every
// section stacked in one scroll area on the right. Below 760px of form
// width the rail collapses into a compact header with section chips.

const brandSoft = "color-mix(in oklab, var(--color-brand-600) 10%, var(--color-grey-0))";
const brandRing = "color-mix(in oklab, var(--color-brand-600) 18%, transparent)";
const narrow = "@container worker-form (max-width: 760px)";

export const WorkerForm = styled.form`
  container: worker-form / inline-size;
  position: relative;
  display: flex; flex-direction: column; min-height: 0;
  width: 100%; height: min(80rem, 90dvh);
  color: var(--color-grey-800); font-size: 1.4rem;
  .sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
  @media (max-width: 640px) { height: 94dvh; }
`;

export const TopBar = styled.header`
  display: flex; align-items: center; gap: 1.2rem;
  padding: 1.4rem 6.4rem 1.4rem 2.4rem;
  border-bottom: 1px solid var(--color-grey-200);
  .crumbs { font-size: 1.3rem; color: var(--color-grey-500); min-width: 0; }
  .crumbs strong { color: var(--color-grey-800); font-weight: 700; }
  .spacer { flex: 1; }
  ${narrow} { padding: 1.2rem 5.6rem 1.2rem 1.6rem; .crumbs .section { display: none; } }
`;

export const SaveState = styled.span<{ $dirty: boolean }>`
  display: inline-flex; align-items: center; gap: .6rem; white-space: nowrap;
  font-size: 1.2rem; font-weight: 600; color: var(--color-grey-500);
  &::before { content: ""; width: .8rem; height: .8rem; border-radius: 50%;
    background: ${(p) => (p.$dirty ? "var(--color-gold-700)" : "var(--color-gov-green-700)")}; }
  ${narrow} { .label { display: none; } }
`;

export const Workspace = styled.div`
  flex: 1; min-height: 0; display: grid; grid-template-columns: 28rem minmax(0, 1fr);
  ${narrow} { grid-template-columns: minmax(0, 1fr); grid-template-rows: auto minmax(0, 1fr); }
`;

export const Rail = styled.aside`
  background: var(--color-grey-50); border-right: 1px solid var(--color-grey-200);
  padding: 2.2rem 1.8rem; display: flex; flex-direction: column; gap: 2.2rem; overflow-y: auto;
  ${narrow} { display: none; }
`;

export const IdCard = styled.div`
  display: grid; justify-items: center; text-align: center; gap: 1rem;
  .name { font-size: 1.7rem; font-weight: 700; line-height: 1.25; overflow-wrap: anywhere; }
  .name[data-empty="true"] { color: var(--color-grey-400); font-weight: 600; }
  .rfc { font-family: ui-monospace, "SF Mono", Menlo, monospace; font-size: 1.25rem; color: var(--color-grey-500); letter-spacing: .04em; }
  .hint { font-size: 1.15rem; color: var(--color-grey-500); }
  .photo-error { font-size: 1.2rem; color: var(--color-red-700); }
  .photo-actions { display: flex; gap: .4rem; flex-wrap: wrap; justify-content: center; }
`;

export const Avatar = styled.button<{ $size?: "lg" | "sm"; $dragging?: boolean }>`
  position: relative; display: grid; place-items: center; overflow: hidden; padding: 0; border: 0; cursor: pointer;
  width: ${(p) => (p.$size === "sm" ? "5.2rem" : "11.2rem")}; height: ${(p) => (p.$size === "sm" ? "5.2rem" : "11.2rem")};
  border-radius: ${(p) => (p.$size === "sm" ? "1.6rem" : "3rem")}; flex-shrink: 0;
  background: linear-gradient(140deg, var(--color-brand-600), var(--color-brand-900));
  color: #fff; font-size: ${(p) => (p.$size === "sm" ? "1.8rem" : "3.4rem")}; font-weight: 800; letter-spacing: -.02em;
  img { width: 100%; height: 100%; object-fit: cover; }
  .overlay { position: absolute; inset: auto 0 0 0; padding: .6rem 0 .7rem; font-size: 1.05rem; font-weight: 700;
    letter-spacing: .04em; background: rgb(0 0 0 / .5); opacity: 0; transition: opacity .2s; }
  &:hover .overlay, &:focus-visible .overlay { opacity: 1; }
  ${(p) => p.$dragging && css`outline: 3px dashed var(--color-gold-700); outline-offset: 4px; .overlay { opacity: 1; }`}
  svg { width: 3.2rem; height: 3.2rem; }
`;

export const LinkButton = styled.button`
  background: none; border: 0; padding: .2rem .4rem; font-size: 1.2rem; font-weight: 600; color: var(--color-brand-600);
  &:hover { text-decoration: underline; }
  &:disabled { opacity: .5; }
`;

export const Chips = styled.div`
  display: flex; flex-wrap: wrap; gap: .6rem; justify-content: center;
`;
export const Chip = styled.span<{ $tone?: "brand" | "ok" | "off" | "gold" }>`
  font-size: 1.15rem; font-weight: 700; padding: .3rem .9rem; border-radius: 999px;
  ${(p) => ({
    brand: css`background: ${brandSoft}; color: var(--color-brand-600);`,
    ok: css`background: var(--color-gov-green-100); color: var(--color-gov-green-700);`,
    off: css`background: var(--color-grey-200); color: var(--color-grey-600);`,
    gold: css`background: var(--color-gold-100); color: var(--color-gold-700);`,
  })[p.$tone ?? "brand"]}
`;

export const Progress = styled.div<{ $value: number }>`
  display: grid; gap: .8rem;
  .row { display: flex; justify-content: space-between; font-size: 1.2rem; font-weight: 600; color: var(--color-grey-500); font-variant-numeric: tabular-nums; }
  .bar { height: .6rem; border-radius: 99px; background: var(--color-grey-200); overflow: hidden; }
  .bar span { display: block; height: 100%; width: ${(p) => p.$value}%; background: var(--color-brand-600); border-radius: 99px; transition: width .3s; }
  @media (prefers-reduced-motion: reduce) { .bar span { transition: none; } }
`;

export const SectionIndex = styled.nav`
  display: grid; gap: .2rem;
`;
export const IndexLink = styled.a<{ $current: boolean; $state: "done" | "error" | "pending" }>`
  display: grid; grid-template-columns: 2.2rem minmax(0, 1fr) auto; gap: 1rem; align-items: center;
  padding: .9rem 1rem; border-radius: 1rem; text-decoration: none; color: var(--color-grey-800); font-size: 1.3rem; font-weight: 600;
  background: ${(p) => (p.$current ? "var(--color-grey-0)" : "transparent")};
  box-shadow: ${(p) => (p.$current ? "inset 0 0 0 1px var(--color-grey-200)" : "none")};
  &:hover { background: var(--color-grey-0); }
  .dot { width: 2.2rem; height: 2.2rem; border-radius: 50%; display: grid; place-items: center; border: 2px solid var(--color-grey-300); }
  .dot svg { width: 1.2rem; height: 1.2rem; display: none; }
  ${(p) => p.$state === "done" && css`.dot { background: var(--color-gov-green-700); border-color: var(--color-gov-green-700); color: var(--color-grey-0); } .dot svg { display: block; }`}
  ${(p) => p.$state === "error" && css`.dot { border-color: var(--color-red-700); background: var(--color-red-100); } .count { color: var(--color-red-700); }`}
  .count { font-size: 1.1rem; font-weight: 700; color: var(--color-grey-400); font-variant-numeric: tabular-nums; }
`;

export const MobileHeader = styled.div`
  display: none;
  ${narrow} {
    display: grid; gap: 1rem; padding: 1.2rem 1.4rem 1rem; border-bottom: 1px solid var(--color-grey-200); background: var(--color-grey-50);
    .identity { display: flex; align-items: center; gap: 1.2rem; min-width: 0; }
    .identity .text { display: grid; min-width: 0; }
    .identity strong { font-size: 1.45rem; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .identity span { font-size: 1.15rem; color: var(--color-grey-500); font-family: ui-monospace, "SF Mono", Menlo, monospace; }
  }
`;
export const MobileChips = styled.nav`
  display: flex; gap: .6rem; overflow-x: auto; scrollbar-width: none; scroll-snap-type: x mandatory;
`;
export const MobileChip = styled.a<{ $current: boolean; $state: "done" | "error" | "pending" }>`
  scroll-snap-align: start; flex-shrink: 0; display: inline-flex; gap: .6rem; align-items: center;
  font-size: 1.2rem; font-weight: 700; text-decoration: none; padding: .6rem 1rem; border-radius: 99px;
  border: 1px solid ${(p) => (p.$current ? "var(--color-brand-600)" : "var(--color-grey-200)")};
  color: ${(p) => (p.$current ? "var(--color-brand-600)" : "var(--color-grey-600)")}; background: var(--color-grey-0);
  &::before { content: ""; width: .7rem; height: .7rem; border-radius: 50%;
    background: ${(p) => (p.$state === "error" ? "var(--color-red-700)" : p.$state === "done" ? "var(--color-gov-green-700)" : "var(--color-grey-300)")}; }
`;

export const ScrollArea = styled.div`
  position: relative; min-width: 0; min-height: 0; overflow-y: auto; padding: .8rem 3.2rem 4rem; scroll-padding-top: 1.6rem;
  ${narrow} { padding: 0 1.6rem 2.8rem; }
`;

export const ErrorSummary = styled.div`
  margin-top: 2rem; padding: 1.4rem 1.6rem; display: grid; gap: .8rem; border-radius: 1.2rem;
  border: 1px solid color-mix(in oklab, var(--color-red-700) 35%, transparent); background: var(--color-red-100);
  strong { color: var(--color-red-700); font-size: 1.4rem; }
  ul { list-style: none; margin: 0; padding: 0; display: flex; flex-wrap: wrap; gap: .6rem; }
  button { font-size: 1.2rem; font-weight: 600; border-radius: 99px; padding: .4rem 1rem; color: var(--color-red-700);
    border: 1px solid color-mix(in oklab, var(--color-red-700) 30%, transparent); background: var(--color-grey-0); }
`;

export const Block = styled.section`
  padding-top: 2.8rem; display: grid; gap: 1.8rem;
  & + & { border-top: 1px solid var(--color-grey-200); margin-top: 2.8rem; }
  .head { display: flex; gap: 1.2rem; align-items: baseline; justify-content: space-between; flex-wrap: wrap; }
  h3 { font-size: 1.8rem; font-weight: 700; letter-spacing: -.02em; outline: none; }
  .head p { font-size: 1.3rem; color: var(--color-grey-500); }
`;

export const FieldGrid = styled.div`
  display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 1.6rem 1.4rem;
  ${narrow} { grid-template-columns: minmax(0, 1fr); > * { grid-column: auto !important; } }
`;

const controlBase = css`
  width: 100%; min-width: 0; font: inherit; font-size: 1.4rem; color: var(--color-grey-800);
  background: var(--color-grey-0); border: 1.5px solid var(--color-grey-300); border-radius: 1rem;
  padding: 1rem 1.2rem; min-height: 4.4rem; box-shadow: none; transition: border-color .15s, box-shadow .15s;
  &:hover:not(:disabled) { border-color: var(--color-grey-400); }
  &:focus { outline: none; border-color: var(--color-brand-600); box-shadow: 0 0 0 4px ${brandRing}; }
  &:disabled { opacity: .6; }
`;

const FieldBox = styled.div<{ $span: number; $tone?: "error" | "warning" }>`
  grid-column: span ${(p) => p.$span}; min-width: 0; display: grid; gap: .6rem; align-content: start;
  > label, > .label, legend { font-size: 1.25rem; font-weight: 700; color: var(--color-grey-800); display: flex; gap: .4rem; padding: 0; }
  .req { color: var(--color-brand-600); }
  .opt { color: var(--color-grey-400); font-weight: 500; }
  input:not([type="radio"]):not([type="checkbox"]):not([type="file"]), textarea, select { ${controlBase} }
  textarea { min-height: 8.4rem; resize: vertical; }
  input.mono { font-family: ui-monospace, "SF Mono", Menlo, monospace; letter-spacing: .05em; }
  input.upper { text-transform: uppercase; }
  ${(p) => p.$tone === "error" && css`input, textarea { border-color: var(--color-red-700); }`}
  ${(p) => p.$tone === "warning" && css`input, textarea { border-color: var(--color-gold-700); }`}
  .help { font-size: 1.15rem; color: var(--color-grey-500); }
  .help[data-tone="error"] { color: var(--color-red-700); font-weight: 600; }
  .help[data-tone="warning"] { color: var(--color-gold-700); font-weight: 600; }
`;

type FieldProps = {
  label: ReactNode;
  span?: number;
  required?: boolean;
  optional?: string;
  error?: string;
  warning?: string;
  help?: string;
  children: ReactNode;
};

// Wires label, aria-invalid and aria-describedby to the single control it wraps.
export function Field({ label, span = 6, required, optional, error, warning, help, children }: FieldProps) {
  const helpId = useId();
  const child = isValidElement<{ id?: string; "aria-invalid"?: boolean; "aria-describedby"?: string }>(children) ? children : null;
  const id = child?.props.id;
  const message = error ?? warning ?? help;
  const tone = error ? "error" : warning ? "warning" : undefined;
  return (
    <FieldBox $span={span} $tone={tone}>
      <label htmlFor={id}>{label}{required && <span className="req" aria-hidden="true">*</span>}{optional && <span className="opt">({optional})</span>}</label>
      {child && id ? cloneElement(child, { "aria-invalid": Boolean(error), "aria-describedby": message ? helpId : undefined }) : children}
      {message && <span className="help" id={helpId} data-tone={tone} role={error ? "alert" : undefined}>{message}</span>}
    </FieldBox>
  );
}

export const FieldSet = styled(FieldBox).attrs({ as: "fieldset" })`
  border: 0; margin: 0; padding: 0;
`;

export const ChoiceCards = styled.div`
  display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 1rem;
  ${narrow} { grid-template-columns: minmax(0, 1fr); }
`;
export const Choice = styled.label`
  position: relative; display: grid; gap: .3rem; padding: 1.2rem 1.4rem; border-radius: 1.2rem; cursor: pointer;
  border: 1.5px solid var(--color-grey-300); background: var(--color-grey-0);
  input { position: absolute; opacity: 0; pointer-events: none; }
  strong { font-size: 1.35rem; }
  span { font-size: 1.15rem; color: var(--color-grey-500); }
  &:has(input:checked) { border-color: var(--color-brand-600); background: ${brandSoft}; }
  &:has(input:focus-visible) { outline: 2px solid var(--color-brand-600); outline-offset: 2px; }
  &:has(input:disabled) { opacity: .6; cursor: default; }
`;

export const Switch = styled.label`
  display: flex; align-items: center; gap: 1.2rem; padding: 1rem 1.2rem; min-height: 4.4rem; cursor: pointer;
  border: 1.5px solid var(--color-grey-300); border-radius: 1.2rem;
  input { appearance: none; width: 4rem; height: 2.4rem; margin: 0; border-radius: 99px; flex-shrink: 0; position: relative; cursor: pointer;
    background: var(--color-grey-300); transition: background .2s; }
  input::after { content: ""; position: absolute; top: .3rem; left: .3rem; width: 1.8rem; height: 1.8rem; border-radius: 50%;
    background: #fff; box-shadow: 0 1px 3px rgb(0 0 0 / .25); transition: transform .2s; }
  input:checked { background: var(--color-gov-green-700); }
  input:checked::after { transform: translateX(1.6rem); }
  input:focus-visible { outline: 2px solid var(--color-brand-600); outline-offset: 2px; }
  .text { display: grid; }
  .text strong { font-size: 1.35rem; }
  .text span { font-size: 1.15rem; color: var(--color-grey-500); }
  @media (prefers-reduced-motion: reduce) { input, input::after { transition: none; } }
`;

export const Pills = styled.div`
  display: inline-flex; flex-wrap: wrap; gap: .4rem;
  label { position: relative; }
  input { position: absolute; opacity: 0; pointer-events: none; }
  span { display: inline-block; font-size: 1.2rem; font-weight: 700; padding: .7rem 1.1rem; border-radius: .8rem; cursor: pointer;
    border: 1.5px solid var(--color-grey-300); color: var(--color-grey-600); background: var(--color-grey-0); }
  input:checked + span { background: var(--color-brand-600); border-color: var(--color-brand-600); color: #fff; }
  input:focus-visible + span { outline: 2px solid var(--color-brand-600); outline-offset: 2px; }
  input:disabled + span { opacity: .6; cursor: default; }
`;

export const RowList = styled.div`
  display: grid; gap: 1rem;
  .sub { font-size: 1.3rem; font-weight: 700; }
  .sub span { font-weight: 500; color: var(--color-grey-400); }
`;
export const RowCard = styled.fieldset<{ $error?: boolean }>`
  margin: 0; min-width: 0; display: grid; gap: 1.2rem; padding: 1.4rem; border-radius: 1.4rem; background: var(--color-grey-50);
  border: 1px solid ${(p) => (p.$error ? "var(--color-red-700)" : "var(--color-grey-200)")};
  legend { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); }
  .row-head { display: flex; align-items: center; gap: 1.2rem; flex-wrap: wrap; }
  .row-head > button { margin-left: auto; }
  .row-title { font-size: 1.15rem; font-weight: 800; letter-spacing: .06em; color: var(--color-grey-500); }
  .row-fields { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 1.2rem; }
  .row-fields label { font-size: 1.2rem; font-weight: 700; display: grid; gap: .5rem; }
  .row-fields input { ${controlBase} font-family: ui-monospace, "SF Mono", Menlo, monospace; letter-spacing: .03em; }
  .row-error { font-size: 1.15rem; font-weight: 600; color: var(--color-red-700); }
  ${narrow} { .row-fields { grid-template-columns: minmax(0, 1fr); } }
`;
export const AdmissionLine = styled.div`
  display: grid; grid-template-columns: auto minmax(0, 1fr) auto auto; gap: 1rem; align-items: center;
  input[type="date"] { ${controlBase} }
  ${narrow} { grid-template-columns: minmax(0, 1fr) auto auto; > :first-child { grid-column: 1 / -1; } }
`;
export const Seniority = styled.span<{ $empty: boolean }>`
  font-size: 1.2rem; font-weight: 700; padding: .5rem .9rem; border-radius: .8rem; white-space: nowrap; font-variant-numeric: tabular-nums;
  color: ${(p) => (p.$empty ? "var(--color-grey-400)" : "var(--color-gold-700)")};
  background: ${(p) => (p.$empty ? "transparent" : "var(--color-gold-100)")};
`;
export const IconButton = styled.button`
  width: 3.4rem; height: 3.4rem; border-radius: .8rem; display: grid; place-items: center; flex-shrink: 0;
  border: 1px solid var(--color-grey-200); background: var(--color-grey-0); color: var(--color-grey-500);
  svg { width: 1.6rem; height: 1.6rem; }
  &:hover:not(:disabled) { color: var(--color-red-700); border-color: var(--color-red-700); }
  &:disabled { opacity: .35; cursor: not-allowed; }
`;
export const AddRowButton = styled.button`
  display: flex; gap: .8rem; align-items: center; justify-content: center; padding: 1.2rem; border-radius: 1.2rem;
  border: 1.5px dashed var(--color-grey-300); background: transparent; color: var(--color-brand-600); font-size: 1.3rem; font-weight: 700;
  svg { width: 1.6rem; height: 1.6rem; }
  &:hover:not(:disabled) { background: ${brandSoft}; border-color: var(--color-brand-600); }
`;

export const Footer = styled.footer`
  flex-shrink: 0; display: flex; align-items: center; gap: 1rem; padding: 1.2rem 2.4rem; border-top: 1px solid var(--color-grey-200);
  background: var(--color-grey-0);
  .shortcut { font-size: 1.15rem; color: var(--color-grey-400); }
  kbd { font-family: ui-monospace, "SF Mono", Menlo, monospace; font-size: 1.05rem; border: 1px solid var(--color-grey-300); border-bottom-width: 2px; border-radius: .5rem; padding: .1rem .5rem; color: var(--color-grey-500); }
  .spacer { flex: 1; }
  ${narrow} { padding: 1rem 1.2rem; .shortcut, .spacer, .cancel { display: none; } button[type="submit"] { flex: 1; } }
`;

export const DiscardOverlay = styled.div`
  position: absolute; inset: 0; z-index: 5; display: grid; place-items: center; padding: 2rem; background: rgb(17 24 39 / .45);
  > div { background: var(--color-grey-0); border: 1px solid var(--color-grey-200); border-radius: 1.6rem; padding: 2.2rem; max-width: 38rem;
    display: grid; gap: 1.2rem; box-shadow: var(--shadow-lg); }
  h4 { font-size: 1.7rem; }
  p { font-size: 1.35rem; color: var(--color-grey-500); }
  .actions { display: flex; gap: .8rem; justify-content: flex-end; flex-wrap: wrap; }
`;

export const HiddenInput = styled.input`
  display: none;
`;
