import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import styled from "styled-components";
import { HiOutlineMagnifyingGlass } from "react-icons/hi2";
import { searchAdminNav } from "./adminNavConfig";

const Overlay = styled.div`
  position: fixed;
  inset: 0;
  z-index: 1100;
  display: grid;
  place-items: start center;
  padding: 12vh 1.6rem 1.6rem;
  background: rgb(17 24 39 / 0.4);
  backdrop-filter: blur(2px);
`;

const Dialog = styled.div`
  width: min(56rem, 100%);
  background: var(--color-grey-0);
  border: 1px solid var(--color-grey-200);
  border-radius: 1.4rem;
  box-shadow: var(--shadow-lg);
  overflow: hidden;
`;

const SearchRow = styled.label`
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 0 1.6rem;
  border-bottom: 1px solid var(--color-grey-100);
  color: var(--color-grey-400);
  svg { width: 2rem; height: 2rem; flex-shrink: 0; }
  input {
    flex: 1;
    min-width: 0;
    border: 0;
    background: transparent;
    padding: 1.6rem 0;
    font: inherit;
    font-size: 1.6rem;
    color: var(--color-grey-800);
    box-shadow: none;
  }
  input:focus { outline: none; }
`;

const List = styled.ul`
  list-style: none;
  margin: 0;
  padding: 0.6rem;
  max-height: 36rem;
  overflow-y: auto;
`;

const Option = styled.li<{ $active: boolean }>`
  display: flex;
  align-items: center;
  gap: 1.2rem;
  padding: 1rem 1.2rem;
  border-radius: 0.9rem;
  cursor: pointer;
  font-size: 1.45rem;
  color: ${(p) => (p.$active ? "var(--color-accent-text)" : "var(--color-grey-700)")};
  background: ${(p) => (p.$active ? "color-mix(in oklab, var(--color-brand-600) 11%, var(--color-grey-0))" : "transparent")};
  svg { width: 1.9rem; height: 1.9rem; flex-shrink: 0; color: inherit; }
  small { margin-left: auto; font-size: 1.15rem; color: var(--color-grey-400); }
`;

const Empty = styled.p`
  padding: 2rem 1.6rem;
  font-size: 1.4rem;
  color: var(--color-grey-500);
`;

const Hint = styled.div`
  display: flex;
  gap: 1.6rem;
  padding: 0.8rem 1.6rem;
  border-top: 1px solid var(--color-grey-100);
  font-size: 1.15rem;
  color: var(--color-grey-400);
  kbd {
    font-family: inherit;
    font-size: 1.05rem;
    border: 1px solid var(--color-grey-300);
    border-bottom-width: 2px;
    border-radius: 0.5rem;
    padding: 0 0.5rem;
    color: var(--color-grey-500);
  }
`;

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
}

function CommandPalette({ isOpen, onClose }: CommandPaletteProps) {
  const navigate = useNavigate();
  const listId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const returnFocusRef = useRef<HTMLElement | null>(null);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const results = searchAdminNav(query);

  useEffect(() => {
    if (!isOpen) return;
    returnFocusRef.current = document.activeElement as HTMLElement | null;
    setQuery("");
    setActive(0);
    requestAnimationFrame(() => inputRef.current?.focus());
    return () => {
      if (returnFocusRef.current?.isConnected) returnFocusRef.current.focus();
    };
  }, [isOpen]);

  if (!isOpen) return null;

  function choose(index: number) {
    const item = results[index];
    if (!item) return;
    onClose();
    navigate(item.to);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Escape") {
      event.stopPropagation();
      onClose();
    } else if (event.key === "ArrowDown") {
      event.preventDefault();
      setActive((i) => Math.min(i + 1, results.length - 1));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive((i) => Math.max(i - 1, 0));
    } else if (event.key === "Enter") {
      event.preventDefault();
      choose(active);
    } else if (event.key === "Tab") {
      // Single input: keep focus inside the dialog.
      event.preventDefault();
    }
  }

  return createPortal(
    <Overlay onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <Dialog role="dialog" aria-modal="true" aria-label="Ir a una sección" onKeyDown={handleKeyDown}>
        <SearchRow>
          <HiOutlineMagnifyingGlass aria-hidden="true" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => { setQuery(e.target.value); setActive(0); }}
            placeholder="Ir a… escribe una sección: grupos, asignaturas, horarios"
            role="combobox"
            aria-expanded="true"
            aria-controls={listId}
            aria-activedescendant={results[active] ? `${listId}-${active}` : undefined}
            aria-autocomplete="list"
          />
        </SearchRow>
        {results.length ? (
          <List id={listId} role="listbox" aria-label="Secciones">
            {results.map((item, index) => (
              <Option
                key={item.to}
                id={`${listId}-${index}`}
                role="option"
                aria-selected={index === active}
                $active={index === active}
                onMouseEnter={() => setActive(index)}
                onClick={() => choose(index)}
              >
                <item.icon aria-hidden="true" />
                {item.label}
                <small>{item.group}</small>
              </Option>
            ))}
          </List>
        ) : (
          <Empty>No hay secciones que coincidan con “{query}”.</Empty>
        )}
        <Hint aria-hidden="true">
          <span><kbd>↑</kbd> <kbd>↓</kbd> moverse</span>
          <span><kbd>Enter</kbd> abrir</span>
          <span><kbd>Esc</kbd> cerrar</span>
        </Hint>
      </Dialog>
    </Overlay>,
    document.body
  );
}

export default CommandPalette;
