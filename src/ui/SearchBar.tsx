import styled from "styled-components";
import { HiMagnifyingGlass } from "react-icons/hi2";
import type { ChangeEventHandler } from "react";

const Wrapper = styled.label`
  position: relative;
  display: flex;
  align-items: center;
  flex: 1 1 22rem;
  max-width: 32rem;

  @media (max-width: 640px) {
    max-width: none;
    flex-basis: 100%;
  }
`;

const StyledInput = styled.input`
  width: 100%;
  height: 3.8rem;
  border: 1px solid var(--color-grey-300);
  background-color: var(--color-grey-0);
  border-radius: 1rem;
  padding: 0 1.2rem 0 3.4rem;
  font-size: 1.4rem;
  color: var(--color-grey-800);
  transition: border-color 0.15s, box-shadow 0.15s;

  &:focus {
    outline: none;
    border-color: var(--color-brand-600);
    box-shadow: 0 0 0 3px color-mix(in oklab, var(--color-brand-600) 16%, transparent);
  }
`;

const Icon = styled(HiMagnifyingGlass)`
  position: absolute;
  left: 1.1rem;
  width: 1.6rem;
  height: 1.6rem;
  color: var(--color-grey-400);
  pointer-events: none;
`;

interface SearchBarProps {
  value: string;
  onChange: ChangeEventHandler<HTMLInputElement>;
  placeholder?: string;
  label?: string;
}

function SearchBar({ value, onChange, placeholder = "Buscar...", label }: SearchBarProps) {
  return (
    <Wrapper>
      <Icon aria-hidden="true" />
      <StyledInput type="search" value={value} onChange={onChange} placeholder={placeholder} aria-label={label ?? placeholder} />
    </Wrapper>
  );
}

export default SearchBar;
