import { createContext, useContext, type KeyboardEvent, type MouseEvent, type ReactNode } from "react";
import styled, { css } from "styled-components";
import { HiOutlineInbox } from "react-icons/hi2";

// Record table shared by every admin list. Wide: grid rows with a sticky
// header. Narrow (< 640px of table width): rows become cards -- the first
// cell is the title, middle cells are secondary lines, the last cell
// (actions) sits on the right.

const narrow = "@container record-table (max-width: 640px)";

const StyledTable = styled.div`
  container: record-table / inline-size;
  border: 1px solid var(--color-grey-200);
  font-size: 1.4rem;
  background-color: var(--color-grey-0);
  border-radius: 1.4rem;
  width: 100%;
  /* clip (not hidden/auto) keeps the sticky header working */
  overflow: clip;
`;

const CommonRow = styled.div<{ $columns: string }>`
  display: grid;
  grid-template-columns: ${(p) => p.$columns};
  column-gap: 2rem;
  align-items: center;
  padding: 0 1.8rem;
  min-width: 0;
  > * { min-width: 0; overflow-wrap: anywhere; }
`;

const StyledHeader = styled(CommonRow)`
  position: sticky;
  top: 6.4rem;
  z-index: 2;
  padding-block: 1.1rem;
  background-color: var(--color-grey-50);
  border-bottom: 1px solid var(--color-grey-200);
  font-size: 1.25rem;
  font-weight: 700;
  color: var(--color-grey-500);
  > * { overflow-wrap: normal; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

  ${narrow} { display: none; }
`;

const StyledRow = styled(CommonRow)<{ $interactive: boolean }>`
  padding-block: 1.1rem;
  min-height: 5.6rem;
  border-bottom: 1px solid var(--color-grey-100);
  transition: background-color 0.12s ease;

  &:last-child { border-bottom: 0; }
  &:hover { background-color: var(--color-grey-50); }

  ${(p) =>
    p.$interactive &&
    css`
      cursor: pointer;
      &:focus-visible { outline: 2px solid var(--color-brand-600); outline-offset: -2px; }
    `}

  ${narrow} {
    grid-template-columns: minmax(0, 1fr) auto;
    row-gap: 0.3rem;
    padding: 1.2rem 1.4rem;
    > * { grid-column: 1; }
    > :first-child { font-weight: 600; }
    > :not(:first-child):not(:last-child) { font-size: 1.25rem; color: var(--color-grey-500); }
    > :last-child { grid-column: 2; grid-row: 1 / span 6; align-self: center; }
    > [data-narrow="hide"] { display: none; }
  }
`;

const ToolbarBox = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.8rem;
  padding: 1.2rem;
  border-bottom: 1px solid var(--color-grey-200);
  &:not(:has(*)) { display: none; }
`;

const FooterBox = styled.footer`
  display: flex;
  align-items: center;
  padding: 1rem 1.4rem;
  border-top: 1px solid var(--color-grey-200);
  background-color: var(--color-grey-0);
  &:not(:has(*)) { display: none; }
`;

const EmptyBox = styled.div`
  display: grid;
  justify-items: center;
  gap: 0.8rem;
  padding: 4.8rem 2rem;
  text-align: center;
  .icon {
    width: 4.8rem;
    height: 4.8rem;
    border-radius: 1.4rem;
    display: grid;
    place-items: center;
    background: color-mix(in oklab, var(--color-brand-600) 10%, var(--color-grey-0));
    color: var(--color-accent-text);
  }
  .icon svg { width: 2.4rem; height: 2.4rem; }
  strong { font-size: 1.5rem; }
  p { font-size: 1.35rem; color: var(--color-grey-500); max-width: 40ch; }
`;

const Shimmer = styled.span<{ $w: string }>`
  display: block;
  height: 1.2rem;
  width: ${(p) => p.$w};
  max-width: 100%;
  border-radius: 0.6rem;
  background: linear-gradient(90deg, var(--color-grey-100) 0, var(--color-grey-200) 50%, var(--color-grey-100) 100%);
  background-size: 200% 100%;
  animation: table-shimmer 1.2s linear infinite;
  @keyframes table-shimmer { from { background-position: 200% 0; } to { background-position: -200% 0; } }
  @media (prefers-reduced-motion: reduce) { animation: none; }
`;

interface TableContextValue {
  columns: string;
}

const TableContext = createContext<TableContextValue | undefined>(undefined);

interface TableProps {
  columns: string;
  children: ReactNode;
  label?: string;
}

function Table({ columns, children, label }: TableProps) {
  return (
    <TableContext.Provider value={{ columns }}>
      <StyledTable role="table" aria-label={label}>{children}</StyledTable>
    </TableContext.Provider>
  );
}

function Toolbar({ children }: { children: ReactNode }) {
  return <ToolbarBox role="presentation">{children}</ToolbarBox>;
}

function Header({ children }: { children: ReactNode }) {
  const { columns } = useContext(TableContext)!;
  return (
    <StyledHeader role="row" $columns={columns} as="header">
      {children}
    </StyledHeader>
  );
}

const INTERACTIVE = "button, a, input, select, textarea, label, [role='menu'], [role='menuitem'], [data-row-ignore]";

interface RowProps {
  children: ReactNode;
  // Primary action of the record (usually "Editar"). Clicks on buttons,
  // links or inputs inside the row never trigger it.
  onActivate?: () => void;
  activateLabel?: string;
}

function Row({ children, onActivate, activateLabel }: RowProps) {
  const { columns } = useContext(TableContext)!;
  function handleClick(event: MouseEvent<HTMLDivElement>) {
    if (!onActivate) return;
    if ((event.target as HTMLElement).closest(INTERACTIVE)) return;
    if (window.getSelection()?.toString()) return;
    onActivate();
  }
  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (!onActivate || event.target !== event.currentTarget) return;
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onActivate();
    }
  }
  return (
    <StyledRow
      role="row"
      $columns={columns}
      $interactive={Boolean(onActivate)}
      tabIndex={onActivate ? 0 : undefined}
      aria-label={onActivate ? activateLabel : undefined}
      title={onActivate ? activateLabel : undefined}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
    >
      {children}
    </StyledRow>
  );
}

interface EmptyStateProps {
  title?: string;
  message?: string;
  action?: ReactNode;
}

export function TableEmpty({ title = "No hay registros", message = "Cuando agregues registros aparecerán aquí.", action }: EmptyStateProps) {
  return (
    <EmptyBox>
      <span className="icon" aria-hidden="true"><HiOutlineInbox /></span>
      <strong>{title}</strong>
      {message && <p>{message}</p>}
      {action}
    </EmptyBox>
  );
}

interface BodyProps<T> {
  data: T[];
  render: (item: T) => ReactNode;
  isLoading?: boolean;
  empty?: ReactNode;
}

const SKELETON_WIDTHS = ["70%", "55%", "40%", "60%", "30%"];

function Body<T>({ data, render, isLoading, empty }: BodyProps<T>) {
  const { columns } = useContext(TableContext)!;
  if (isLoading) {
    const count = columns.trim().split(/\s+/).length;
    return (
      <section aria-busy="true" aria-label="Cargando registros">
        {Array.from({ length: 6 }, (_, row) => (
          <StyledRow key={row} role="row" $columns={columns} $interactive={false}>
            {Array.from({ length: count }, (_, col) => (
              <Shimmer key={col} $w={col === count - 1 ? "2.4rem" : SKELETON_WIDTHS[(row + col) % SKELETON_WIDTHS.length]} />
            ))}
          </StyledRow>
        ))}
      </section>
    );
  }
  if (!data.length) return <>{empty ?? <TableEmpty />}</>;
  return <section>{data.map(render)}</section>;
}

Table.Toolbar = Toolbar;
Table.Header = Header;
Table.Body = Body;
Table.Row = Row;
Table.Footer = FooterBox;

export default Table;
