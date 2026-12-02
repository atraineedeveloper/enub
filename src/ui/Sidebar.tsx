import styled, { css } from "styled-components";
import { NavLink } from "react-router-dom";
import { HiXMark } from "react-icons/hi2";
import { ADMIN_NAV } from "./adminNavConfig";
import AccountPopover from "./AccountPopover";
import DirectLogoutButton from "./DirectLogoutButton";
import { useCurrentIdentity } from "../features/authentication/useCurrentIdentity";

// Desktop: 25rem expanded or a 6.8rem icon rail (remembered by AppLayout).
// Mobile (<= 900px): an off-canvas drawer that starts closed.
const StyledSidebar = styled.aside<{ $collapsed: boolean; $open: boolean }>`
  grid-row: 1 / -1;
  position: sticky;
  top: 0;
  height: 100dvh;
  width: ${(p) => (p.$collapsed ? "6.8rem" : "25rem")};
  display: grid;
  grid-template-rows: auto minmax(0, 1fr) auto;
  background-color: var(--color-grey-0);
  border-right: 1px solid var(--color-grey-100);
  transition: width 0.22s ease;
  z-index: 11;
  /* visible so the account popover can open beyond the icon rail */
  overflow: visible;

  @media (max-width: 900px) {
    position: fixed;
    inset: 0 auto 0 0;
    width: min(85vw, 30rem);
    box-shadow: var(--shadow-lg);
    transform: translateX(${(p) => (p.$open ? "0" : "-100%")});
    visibility: ${(p) => (p.$open ? "visible" : "hidden")};
    transition: transform 0.22s ease, visibility 0.22s;
  }

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`;

const Brand = styled.div<{ $collapsed: boolean }>`
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1.6rem ${(p) => (p.$collapsed ? "1.6rem" : "1.6rem")} 1.4rem;
  min-height: 6.4rem;

  .seal {
    width: 3.6rem;
    height: 3.6rem;
    flex-shrink: 0;
    border-radius: 1rem;
    display: grid;
    place-items: center;
    background: linear-gradient(140deg, var(--color-brand-600), var(--color-brand-900));
    color: #fff;
    font-size: 1.2rem;
    font-weight: 800;
    letter-spacing: 0.02em;
  }
  .text {
    display: ${(p) => (p.$collapsed ? "none" : "grid")};
    line-height: 1.2;
    white-space: nowrap;
    min-width: 0;
  }
  .text strong {
    font-size: 1.6rem;
    font-weight: 800;
    color: var(--color-brand-600);
  }
  .text span {
    font-size: 1.1rem;
    color: var(--color-grey-500);
  }
  .close {
    display: none;
    margin-left: auto;
  }

  @media (max-width: 900px) {
    .text {
      display: grid;
    }
    .close {
      display: inline-grid;
    }
  }
`;

const CloseButton = styled.button`
  place-items: center;
  width: 3.6rem;
  height: 3.6rem;
  border: 1px solid var(--color-grey-200);
  border-radius: 0.9rem;
  background: var(--color-grey-0);
  color: var(--color-grey-600);
`;

const Nav = styled.nav<{ $collapsed: boolean }>`
  overflow-y: auto;
  overflow-x: hidden;
  padding: 0.4rem 1rem 1.2rem;
  display: flex;
  flex-direction: column;
  gap: 1.4rem;
  scrollbar-width: thin;

  .group {
    display: grid;
    gap: 0.2rem;
  }
  .group-label {
    font-size: 1.05rem;
    font-weight: 700;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: var(--color-grey-400);
    padding: 0.6rem 1rem 0.4rem;
    white-space: nowrap;
  }

  ${(p) =>
    p.$collapsed &&
    css`
      .group-label {
        position: absolute;
        width: 1px;
        height: 1px;
        overflow: hidden;
        clip: rect(0 0 0 0);
      }
      .group + .group {
        border-top: 1px solid var(--color-grey-100);
        padding-top: 1rem;
      }
    `}

  @media (max-width: 900px) {
    .group-label {
      position: static;
      width: auto;
      height: auto;
      clip: auto;
    }
    .group + .group {
      border-top: 0;
      padding-top: 0;
    }
  }
`;

const Item = styled(NavLink)<{ $collapsed: boolean }>`
  position: relative;
  display: flex;
  align-items: center;
  gap: 1.1rem;
  padding: 0.85rem 1rem;
  border-radius: 0.9rem;
  font-size: 1.4rem;
  font-weight: 600;
  color: var(--color-grey-600);
  white-space: nowrap;

  svg {
    width: 2rem;
    height: 2rem;
    flex-shrink: 0;
  }
  &:hover {
    background-color: var(--color-grey-100);
    color: var(--color-grey-800);
  }
  &.active {
    background-color: color-mix(in oklab, var(--color-brand-600) 11%, var(--color-grey-0));
    color: var(--color-accent-text);
  }
  &.active::before {
    content: "";
    position: absolute;
    left: -1rem;
    top: 0.8rem;
    bottom: 0.8rem;
    width: 3px;
    border-radius: 0 3px 3px 0;
    background-color: var(--color-brand-600);
  }

  ${(p) =>
    p.$collapsed &&
    css`
      justify-content: center;
      padding: 0.95rem 0;
      .label {
        position: absolute;
        width: 1px;
        height: 1px;
        overflow: hidden;
        clip: rect(0 0 0 0);
      }
    `}

  @media (max-width: 900px) {
    justify-content: flex-start;
    padding: 0.95rem 1rem;
    .label {
      position: static;
      width: auto;
      height: auto;
      clip: auto;
    }
  }
`;

const Footer = styled.div<{ $collapsed: boolean }>`
  border-top: 1px solid var(--color-grey-100);
  padding: 1rem;
  display: flex;
  justify-content: ${(p) => (p.$collapsed ? "center" : "stretch")};

  > div {
    width: ${(p) => (p.$collapsed ? "auto" : "100%")};
  }

  @media (max-width: 900px) {
    justify-content: stretch;
    > div {
      width: 100%;
    }
  }
`;

interface SidebarProps {
  collapsed: boolean;
  isOpen: boolean;
  onClose: () => void;
  onNavigate?: () => void;
}

function Sidebar({ collapsed, isOpen, onClose, onNavigate }: SidebarProps) {
  const identity = useCurrentIdentity();
  return (
    <StyledSidebar id="admin-sidebar" $collapsed={collapsed} $open={isOpen} aria-label="Menú principal">
      <Brand $collapsed={collapsed}>
        <div className="seal" aria-hidden="true">ENU</div>
        <div className="text">
          <strong>ENU</strong>
          <span>Sistema de gestión escolar</span>
        </div>
        <CloseButton className="close" type="button" aria-label="Cerrar menú" onClick={onClose}>
          <HiXMark size={20} />
        </CloseButton>
      </Brand>

      <Nav $collapsed={collapsed} aria-label="Secciones">
        {ADMIN_NAV.map((group) => (
          <div className="group" key={group.label} role="group" aria-labelledby={`nav-group-${group.label}`}>
            <span className="group-label" id={`nav-group-${group.label}`}>{group.label}</span>
            {group.items.map(({ to, label, icon: Icon }) => (
              <Item key={to} to={to} $collapsed={collapsed} onClick={onNavigate} title={collapsed ? label : undefined}>
                <Icon aria-hidden="true" />
                <span className="label">{label}</span>
              </Item>
            ))}
          </div>
        ))}
      </Nav>

      <Footer $collapsed={collapsed}>
        {identity.status === "ready" ? (
          <AccountPopover identity={identity} placement="above" compact={collapsed} />
        ) : (
          <DirectLogoutButton />
        )}
      </Footer>
    </StyledSidebar>
  );
}

export default Sidebar;
