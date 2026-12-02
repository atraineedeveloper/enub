import type { IconType } from "react-icons";
import {
  HiOutlineAcademicCap,
  HiOutlineBookOpen,
  HiOutlineBuildingLibrary,
  HiOutlineCalendarDays,
  HiOutlineClipboardDocumentList,
  HiOutlineHome,
  HiOutlineIdentification,
  HiOutlineTableCells,
  HiOutlineUserGroup,
  HiOutlineUsers,
} from "react-icons/hi2";

export interface AdminNavItem {
  to: string;
  label: string;
  icon: IconType;
  // Extra words the command palette matches on.
  keywords?: string;
}

export interface AdminNavGroup {
  label: string;
  items: AdminNavItem[];
}

// Single source for the admin sidebar, the command palette and the top bar
// breadcrumb group. Routes themselves stay in App.tsx.
export const ADMIN_NAV: AdminNavGroup[] = [
  { label: "General", items: [{ to: "/dashboard", label: "Panel general", icon: HiOutlineHome, keywords: "inicio dashboard" }] },
  {
    label: "Personal",
    items: [
      { to: "/workers", label: "Trabajadores", icon: HiOutlineUsers, keywords: "personal maestros docentes expedientes" },
      { to: "/roles", label: "Roles", icon: HiOutlineIdentification, keywords: "cargos funciones" },
      { to: "/state-roles", label: "Roles estatales", icon: HiOutlineBuildingLibrary, keywords: "estado" },
    ],
  },
  {
    label: "Académico",
    items: [
      { to: "/degrees", label: "Licenciaturas", icon: HiOutlineAcademicCap, keywords: "carreras" },
      { to: "/study-programs", label: "Programas de estudio", icon: HiOutlineBookOpen, keywords: "planes" },
      { to: "/subjects", label: "Asignaturas", icon: HiOutlineClipboardDocumentList, keywords: "materias" },
      { to: "/groups", label: "Grupos escolares", icon: HiOutlineUserGroup, keywords: "grupos generaciones" },
    ],
  },
  { label: "Horarios", items: [{ to: "/semesters", label: "Semestres y horarios", icon: HiOutlineCalendarDays, keywords: "horario semestre" }] },
  { label: "Configuración", items: [{ to: "/others", label: "Otros datos", icon: HiOutlineTableCells, keywords: "catálogos utilidades" }] },
];

export const ADMIN_NAV_ITEMS = ADMIN_NAV.flatMap((group) => group.items.map((item) => ({ ...item, group: group.label })));

export function adminNavGroupFor(pathname: string): string | undefined {
  return ADMIN_NAV_ITEMS.find((item) => pathname === item.to || pathname.startsWith(`${item.to}/`))?.group;
}

function fold(text: string) {
  return text.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
}

export function searchAdminNav(query: string) {
  const q = fold(query.trim());
  if (!q) return ADMIN_NAV_ITEMS;
  return ADMIN_NAV_ITEMS.filter((item) => fold(`${item.label} ${item.group} ${item.keywords ?? ""}`).includes(q));
}
