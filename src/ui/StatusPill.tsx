import styled from "styled-components";

type Tone = "ok" | "off" | "warn" | "brand";

const tones: Record<Tone, string> = {
  ok: "background: var(--color-gov-green-100); color: var(--color-gov-green-700);",
  off: "background: var(--color-grey-100); color: var(--color-grey-600);",
  warn: "background: var(--color-gold-100); color: var(--color-gold-700);",
  brand: "background: color-mix(in oklab, var(--color-brand-600) 11%, var(--color-grey-0)); color: var(--color-accent-text);",
};

const StatusPill = styled.span<{ $tone?: Tone }>`
  display: inline-flex;
  align-items: center;
  gap: 0.6rem;
  width: fit-content;
  padding: 0.3rem 0.9rem;
  border-radius: 999px;
  font-size: 1.2rem;
  font-weight: 700;
  white-space: nowrap;
  ${(p) => tones[p.$tone ?? "off"]}

  &::before {
    content: "";
    width: 0.6rem;
    height: 0.6rem;
    border-radius: 50%;
    background: currentColor;
  }
`;

export default StatusPill;
