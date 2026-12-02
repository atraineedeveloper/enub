import { useState, type ChangeEvent } from "react";
import { useStateRoles } from "./useStateRoles";
import StateRoleRow from "./StateRoleRow";
import Table, { TableEmpty } from "../../ui/Table";
import ErrorMessage from "../../ui/ErrorMessage";
import { usePagination } from "../../hooks/usePagination";
import Pagination from "../../ui/Pagination";
import SearchBar from "../../ui/SearchBar";
import PageHeader from "../../ui/PageHeader";

function StateRoleTable() {
  const { isLoading, stateRoles, error } = useStateRoles();
  const [searchTerm, setSearchTerm] = useState("");
  const term = searchTerm.toLowerCase();
  const filtered = (stateRoles ?? []).filter(
    (role) => (role.name_worker ?? "").toLowerCase().includes(term) || (role.role ?? "").toLowerCase().includes(term)
  );
  const { currentPage, totalPages, totalCount, paginatedData, setCurrentPage } = usePagination(filtered);

  function handleSearch(e: ChangeEvent<HTMLInputElement>) {
    setSearchTerm(e.target.value);
    setCurrentPage(1);
  }

  return (
    <>
      <PageHeader title="Roles estatales" count={isLoading ? undefined : stateRoles?.length} description="Cargos a nivel estatal y quién los ocupa." />
      {error ? (
        <ErrorMessage message={error.message} />
      ) : (
        <Table columns="minmax(0, 1fr) minmax(0, 1.6fr) 5rem" label="Roles estatales">
          <Table.Toolbar>
            <SearchBar value={searchTerm} onChange={handleSearch} placeholder="Buscar por rol o persona" />
          </Table.Toolbar>
          <Table.Header>
            <div>Rol</div>
            <div>Persona</div>
            <div><span className="sr-only">Acciones</span></div>
          </Table.Header>
          <Table.Body
            isLoading={isLoading}
            data={paginatedData}
            render={(role) => <StateRoleRow role={role} key={role.id} />}
            empty={<TableEmpty title={searchTerm ? "Sin coincidencias" : "Aún no hay roles estatales"} message={searchTerm ? "Prueba con otro rol o nombre." : ""} />}
          />
          <Table.Footer>
            <Pagination currentPage={currentPage} totalPages={totalPages} totalCount={totalCount} onPageChange={setCurrentPage} />
          </Table.Footer>
        </Table>
      )}
    </>
  );
}

export default StateRoleTable;
