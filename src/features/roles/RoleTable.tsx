import { useState, type ChangeEvent } from "react";
import { useRoles } from "./useRoles";
import RoleRow from "./RoleRow";
import Table, { TableEmpty } from "../../ui/Table";
import ErrorMessage from "../../ui/ErrorMessage";
import { usePagination } from "../../hooks/usePagination";
import Pagination from "../../ui/Pagination";
import SearchBar from "../../ui/SearchBar";
import PageHeader from "../../ui/PageHeader";

function RoleTable() {
  const { isLoading, roles, error } = useRoles();
  const [searchTerm, setSearchTerm] = useState("");
  const term = searchTerm.toLowerCase();
  const filtered = (roles ?? []).filter(
    (role) => (role.workers?.name ?? "").toLowerCase().includes(term) || (role.role ?? "").toLowerCase().includes(term)
  );
  const { currentPage, totalPages, totalCount, paginatedData, setCurrentPage } = usePagination(filtered);

  function handleSearch(e: ChangeEvent<HTMLInputElement>) {
    setSearchTerm(e.target.value);
    setCurrentPage(1);
  }

  return (
    <>
      <PageHeader title="Roles escolares" count={isLoading ? undefined : roles?.length} description="Cargos dentro de la escuela y quién los ocupa." />
      {error ? (
        <ErrorMessage message={error.message} />
      ) : (
        <Table columns="minmax(0, 1fr) minmax(0, 1.6fr) 5rem" label="Roles escolares">
          <Table.Toolbar>
            <SearchBar value={searchTerm} onChange={handleSearch} placeholder="Buscar por rol o trabajador" />
          </Table.Toolbar>
          <Table.Header>
            <div>Rol</div>
            <div>Trabajador</div>
            <div><span className="sr-only">Acciones</span></div>
          </Table.Header>
          <Table.Body
            isLoading={isLoading}
            data={paginatedData}
            render={(role) => <RoleRow role={role} key={role.id} />}
            empty={<TableEmpty title={searchTerm ? "Sin coincidencias" : "Aún no hay roles"} message={searchTerm ? "Prueba con otro rol o nombre." : ""} />}
          />
          <Table.Footer>
            <Pagination currentPage={currentPage} totalPages={totalPages} totalCount={totalCount} onPageChange={setCurrentPage} />
          </Table.Footer>
        </Table>
      )}
    </>
  );
}

export default RoleTable;
