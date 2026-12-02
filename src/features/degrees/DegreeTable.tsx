import { useState, type ChangeEvent } from "react";
import DegreeRow from "./DegreeRow";
import { useDegrees } from "./useDegrees";
import Table, { TableEmpty } from "../../ui/Table";
import ErrorMessage from "../../ui/ErrorMessage";
import { usePagination } from "../../hooks/usePagination";
import Pagination from "../../ui/Pagination";
import SearchBar from "../../ui/SearchBar";
import PageHeader from "../../ui/PageHeader";

function DegreeTable() {
  const { isLoading, degrees, error } = useDegrees();
  const [searchTerm, setSearchTerm] = useState("");
  const term = searchTerm.toLowerCase();
  const filtered = (degrees ?? []).filter(
    (degree) => (degree.name ?? "").toLowerCase().includes(term) || (degree.code ?? "").toLowerCase().includes(term)
  );
  const { currentPage, totalPages, totalCount, paginatedData, setCurrentPage } = usePagination(filtered);

  function handleSearch(e: ChangeEvent<HTMLInputElement>) {
    setSearchTerm(e.target.value);
    setCurrentPage(1);
  }

  return (
    <>
      <PageHeader title="Licenciaturas" count={isLoading ? undefined : degrees?.length} description="Carreras que ofrece la escuela y su clave." />
      {error ? (
        <ErrorMessage message={error.message} />
      ) : (
        <Table columns="12rem minmax(0, 1fr) 5rem" label="Licenciaturas">
          <Table.Toolbar>
            <SearchBar value={searchTerm} onChange={handleSearch} placeholder="Buscar por nombre o clave" label="Buscar licenciatura" />
          </Table.Toolbar>
          <Table.Header>
            <div>Clave</div>
            <div>Nombre</div>
            <div><span className="sr-only">Acciones</span></div>
          </Table.Header>
          <Table.Body
            isLoading={isLoading}
            data={paginatedData}
            render={(degree) => <DegreeRow degree={degree} key={degree.id} />}
            empty={<TableEmpty title={searchTerm ? "Sin coincidencias" : "Aún no hay licenciaturas"} message={searchTerm ? "Prueba con otro nombre o clave." : ""} />}
          />
          <Table.Footer>
            <Pagination currentPage={currentPage} totalPages={totalPages} totalCount={totalCount} onPageChange={setCurrentPage} />
          </Table.Footer>
        </Table>
      )}
    </>
  );
}

export default DegreeTable;
