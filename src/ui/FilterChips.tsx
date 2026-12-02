import styled from "styled-components";

const Group = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0.6rem;
`;

const Chip = styled.button<{ $active: boolean }>`
  display: inline-flex;
  align-items: center;
  gap: 0.6rem;
  height: 3.4rem;
  padding: 0 1.2rem;
  border-radius: 999px;
  font-size: 1.3rem;
  font-weight: 600;
  line-height: 1;
  border: 1px solid ${(p) => (p.$active ? "var(--color-brand-600)" : "var(--color-grey-300)")};
  background: ${(p) => (p.$active ? "color-mix(in oklab, var(--color-brand-600) 11%, var(--color-grey-0))" : "var(--color-grey-0)")};
  color: ${(p) => (p.$active ? "var(--color-accent-text)" : "var(--color-grey-600)")};
  .n { font-variant-numeric: tabular-nums; opacity: 0.75; }
  &:hover { border-color: ${(p) => (p.$active ? "var(--color-brand-600)" : "var(--color-grey-400)")}; }
`;

export interface FilterOption<T extends string> {
  value: T;
  label: string;
  count?: number;
}

interface FilterChipsProps<T extends string> {
  label: string;
  options: FilterOption<T>[];
  value: T;
  onChange: (value: T) => void;
}

function FilterChips<T extends string>({ label, options, value, onChange }: FilterChipsProps<T>) {
  return (
    <Group role="group" aria-label={label}>
      {options.map((option) => (
        <Chip key={option.value} type="button" $active={option.value === value} aria-pressed={option.value === value} onClick={() => onChange(option.value)}>
          {option.label}
          {typeof option.count === "number" && <span className="n">{option.count}</span>}
        </Chip>
      ))}
    </Group>
  );
}

export default FilterChips;
