import styled from "styled-components";
import { useLocation } from "react-router-dom";
import { HiOutlineMagnifyingGlass, HiOutlineBars3 } from "react-icons/hi2";
import DarkModeToggle from "./DarkModeToggle";
import { ADMIN_NAV_ITEMS, adminNavGroupFor } from "./adminNavConfig";
import { resolveRouteContextLabel } from "./routeContext";

const Bar = styled.header`
  position: sticky;
  top: 0;
  z-index: 10;
  display: flex;
  align-items: center;
  gap: 1rem;
  height: 6.4rem;
  padding: 0 2.4rem 0 1.6rem;
  background-color: color-mix(in oklab, var(--color-grey-0) 92%, transparent);
  backdrop-filter: blur(8px);
  border-bottom: 1px solid var(--color-grey-100);

  @media (max-width: 900px) {
    padding: 0 1.2rem;
  }
`;

const IconButton = styled.button`
  display: grid;
  place-items: center;
  width: 4rem;
  height: 4rem;
  flex-shrink: 0;
  border: 1px solid var(--color-grey-200);
  border-radius: 1rem;
  background: var(--color-grey-0);
  color: var(--color-grey-600);
  svg { width: 2rem; height: 2rem; }
  &:hover { background: var(--color-grey-100); color: var(--color-grey-800); }
`;

const Crumbs = styled.nav`
  min-width: 0;
  ol {
    display: flex;
    align-items: center;
    gap: 0.6rem;
    list-style: none;
    margin: 0;
    padding: 0;
    font-size: 1.35rem;
    white-space: nowrap;
  }
  li { color: var(--color-grey-500); }
  li + li::before { content: "/"; color: var(--color-grey-300); margin-right: 0.6rem; }
  li[aria-current="page"] { color: var(--color-grey-800); font-weight: 700; overflow: hidden; text-overflow: ellipsis; }

  @media (max-width: 900px) {
    li:not([aria-current]) { display: none; }
    li + li::before { display: none; }
  }
`;

const SearchButton = styled.button`
  display: flex;
  align-items: center;
  gap: 0.8rem;
  width: 26rem;
  height: 4rem;
  padding: 0 1rem 0 1.2rem;
  border: 1px solid var(--color-grey-200);
  border-radius: 1rem;
  background: var(--color-grey-50);
  color: var(--color-grey-400);
  font-size: 1.35rem;
  /* GlobalStyles sets line-height: 0 on buttons with icons */
  line-height: 1.4;
  svg { width: 1.7rem; height: 1.7rem; }
  kbd {
    line-height: 1.6;
    margin-left: auto;
    font-family: inherit;
    font-size: 1.1rem;
    border: 1px solid var(--color-grey-300);
    border-bottom-width: 2px;
    border-radius: 0.5rem;
    padding: 0 0.5rem;
    color: var(--color-grey-500);
  }
  &:hover { border-color: var(--color-grey-300); }

  @media (max-width: 900px) {
    width: 4rem;
    padding: 0;
    justify-content: center;
    .text, kbd { display: none; }
  }
`;

const Spacer = styled.div`
  flex: 1;
`;

interface AdminTopBarProps {
  onToggleSidebar: () => void;
  isSidebarExpanded: boolean;
  onOpenSearch: () => void;
}

function AdminTopBar({ onToggleSidebar, isSidebarExpanded, onOpenSearch }: AdminTopBarProps) {
  const { pathname } = useLocation();
  const group = adminNavGroupFor(pathname);
  const exact = ADMIN_NAV_ITEMS.find((item) => item.to === pathname);
  const current = exact?.label ?? resolveRouteContextLabel(pathname);
  const isMac = typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform);

  return (
    <Bar>
      <IconButton type="button" onClick={onToggleSidebar} aria-controls="admin-sidebar" aria-expanded={isSidebarExpanded}
        aria-label={isSidebarExpanded ? "Contraer menú" : "Expandir menú"}>
        <HiOutlineBars3 aria-hidden="true" />
      </IconButton>
      <Crumbs aria-label="Ruta">
        <ol>
          {group && <li>{group}</li>}
          <li aria-current="page">{current}</li>
        </ol>
      </Crumbs>
      <Spacer />
      <SearchButton type="button" onClick={onOpenSearch} aria-label="Ir a una sección" aria-keyshortcuts="Control+K Meta+K">
        <HiOutlineMagnifyingGlass aria-hidden="true" />
        <span className="text">Ir a…</span>
        <kbd aria-hidden="true">{isMac ? "⌘ K" : "Ctrl K"}</kbd>
      </SearchButton>
      <DarkModeToggle />
    </Bar>
  );
}

export default AdminTopBar;
