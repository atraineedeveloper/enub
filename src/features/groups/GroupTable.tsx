import { useState, type ReactNode } from "react";
import { useGroups } from "./useGroups";
import GroupRow from "./GroupRow";
import calculateSemesterGroup from "../../helpers/calculateSemesterGroup";
import Table, { TableEmpty } from "../../ui/Table";
import ErrorMessage from "../../ui/ErrorMessage";
import { usePagination } from "../../hooks/usePagination";
import Pagination from "../../ui/Pagination";
import SearchBar from "../../ui/SearchBar";
import Select from "../../ui/Select";
import PageHeader from "../../ui/PageHeader";
import FilterChips from "../../ui/FilterChips";

type StatusFilter = "active" | "archived" | "all";

interface GroupTableProps {
  actions?: ReactNode;
  // Rendered between the page header and the table (create form, audit).
  children?: ReactNode;
}

export default function GroupTable({ actions, children }: GroupTableProps) {
  const { isLoading, groups, error } = useGroups();
  const [searchTerm, setSearchTerm] = useState("");
  const [status, setStatus] = useState<StatusFilter>("active");
  const [academic, setAcademic] = useState("all");
  const all = groups ?? [];
  const filtered = all.filter(group => {
    const grade = calculateSemesterGroup(group.year_of_admission);
    const term = searchTerm.trim().toLowerCase();
    return (status === "all" || (status === "archived" ? !!group.archived_at : !group.archived_at))
      && (academic === "all" || (academic === "current" && grade >= 1 && grade <= 8) || (academic === "graduated" && grade > 8) || (academic === "future" && grade < 1))
      && [group.year_of_admission, group.letter, group.degrees?.code, group.degrees?.name].some(value => String(value ?? "").toLowerCase().includes(term));
  });
  const { currentPage, totalPages, totalCount, paginatedData, setCurrentPage } = usePagination(filtered);
  const activeCount = all.filter(g => !g.archived_at).length;

  return (
    <>
      <PageHeader title="Grupos escolares" count={isLoading ? undefined : all.length} description="Generaciones por licenciatura. Archiva los grupos que ya no reciben horarios." actions={actions} />
      {children}
      {error ? (
        <ErrorMessage message={error.message} />
      ) : (
        <Table columns="minmax(0, 1fr) 0.7fr minmax(0, 1fr) 0.9fr 5rem" label="Grupos escolares">
          <Table.Toolbar>
            <SearchBar value={searchTerm} onChange={e => { setSearchTerm(e.target.value); setCurrentPage(1); }} placeholder="Buscar por año, letra o licenciatura" label="Buscar grupo" />
            <FilterChips<StatusFilter>
              label="Estado administrativo"
              value={status}
              onChange={value => { setStatus(value); setCurrentPage(1); }}
              options={[
                { value: "active", label: "Activos", count: activeCount },
                { value: "archived", label: "Archivados", count: all.length - activeCount },
                { value: "all", label: "Todos", count: all.length },
              ]}
            />
            <Select aria-label="Situación académica" value={academic} onChange={e => { setAcademic(e.target.value); setCurrentPage(1); }}>
              <option value="all">Todas las generaciones</option><option value="current">En formación</option><option value="graduated">Egresados</option><option value="future">Futuros</option>
            </Select>
          </Table.Toolbar>
          <Table.Header><div>Generación</div><div>Grupo</div><div>Licenciatura</div><div>Estado</div><div><span className="sr-only">Acciones</span></div></Table.Header>
          <Table.Body
            isLoading={isLoading}
            data={paginatedData}
            render={group => <GroupRow group={group} key={group.id} />}
            empty={<TableEmpty title="No hay grupos que coincidan" message="Cambia la búsqueda o los filtros de estado y generación." />}
          />
          <Table.Footer><Pagination currentPage={currentPage} totalPages={totalPages} totalCount={totalCount} onPageChange={setCurrentPage} /></Table.Footer>
        </Table>
      )}
    </>
  );
}
