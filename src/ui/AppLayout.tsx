import { Outlet, useLocation } from "react-router-dom";
import { useCallback, useEffect, useState, Suspense } from "react";
import styled from "styled-components";
import Sidebar from "./Sidebar";
import AdminTopBar from "./AdminTopBar";
import CommandPalette from "./CommandPalette";
import Spinner from "./Spinner";
import ErrorBoundary from "./ErrorBoundary";

const COLLAPSED_KEY = "enub:sidebar-collapsed";
const MOBILE_QUERY = "(max-width: 900px)";

const StyledAppLayout = styled.div`
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  min-height: 100dvh;
  background-color: var(--color-grey-50);

  @media (max-width: 900px) {
    grid-template-columns: minmax(0, 1fr);
  }
`;

const Column = styled.div`
  min-width: 0;
  display: flex;
  flex-direction: column;
`;

const Main = styled.main`
  flex: 1;
  min-width: 0;
  width: 100%;
  max-width: 148rem;
  margin: 0 auto;
  padding: 3.2rem 4rem 6.4rem;

  @media (max-width: 900px) {
    padding: 2rem 1.6rem 4.8rem;
  }
`;

const Scrim = styled.div<{ $isOpen: boolean }>`
  display: none;

  @media (max-width: 900px) {
    display: block;
    position: fixed;
    inset: 0;
    z-index: 10;
    background: rgba(17, 24, 39, 0.4);
    backdrop-filter: blur(2px);
    opacity: ${(p) => (p.$isOpen ? 1 : 0)};
    pointer-events: ${(p) => (p.$isOpen ? "auto" : "none")};
    transition: opacity 0.2s ease;
  }
`;

function readCollapsed() {
  try {
    return localStorage.getItem(COLLAPSED_KEY) === "1";
  } catch {
    return false;
  }
}

function isMobileViewport() {
  return typeof window !== "undefined" && window.matchMedia?.(MOBILE_QUERY).matches;
}

function AppLayout() {
  const [collapsed, setCollapsed] = useState(readCollapsed);
  // The mobile drawer always starts closed so it never covers the page on load.
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => {
    try {
      localStorage.setItem(COLLAPSED_KEY, collapsed ? "1" : "0");
    } catch {
      // Storage can be unavailable (private mode); the preference just won't persist.
    }
  }, [collapsed]);

  useEffect(() => setIsDrawerOpen(false), [pathname]);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setIsSearchOpen(true);
      } else if (event.key === "Escape" && isDrawerOpen) {
        setIsDrawerOpen(false);
      }
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [isDrawerOpen]);

  const handleToggle = useCallback(() => {
    if (isMobileViewport()) setIsDrawerOpen((open) => !open);
    else setCollapsed((value) => !value);
  }, []);
  const closeSearch = useCallback(() => setIsSearchOpen(false), []);

  const isExpanded = isMobileViewport() ? isDrawerOpen : !collapsed;

  return (
    <StyledAppLayout>
      <Sidebar collapsed={collapsed} isOpen={isDrawerOpen} onClose={() => setIsDrawerOpen(false)} />
      <Scrim $isOpen={isDrawerOpen} onClick={() => setIsDrawerOpen(false)} aria-hidden="true" />
      <Column>
        <AdminTopBar onToggleSidebar={handleToggle} isSidebarExpanded={isExpanded} onOpenSearch={() => setIsSearchOpen(true)} />
        <Main>
          <Suspense fallback={<Spinner />}>
            <ErrorBoundary>
              <Outlet />
            </ErrorBoundary>
          </Suspense>
        </Main>
      </Column>
      <CommandPalette isOpen={isSearchOpen} onClose={closeSearch} />
    </StyledAppLayout>
  );
}

export default AppLayout;
