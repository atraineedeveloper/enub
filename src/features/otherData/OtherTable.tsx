import { useState, type ChangeEvent } from "react";
import { useUtilities } from "./useUtilities";
import OtherRow from "./OtherRow";
import Table, { TableEmpty } from "../../ui/Table";
import ErrorMessage from "../../ui/ErrorMessage";
import { usePagination } from "../../hooks/usePagination";
import Pagination from "../../ui/Pagination";
import SearchBar from "../../ui/SearchBar";
import PageHeader from "../../ui/PageHeader";

function OtherTable() {
  const { isLoading, utilities, error } = useUtilities();
  const [searchTerm, setSearchTerm] = useState("");
  const term = searchTerm.toLowerCase();
  const filtered = (utilities ?? []).filter(
    (utility) => (utility.value ?? "").toLowerCase().includes(term) || (utility.description ?? "").toLowerCase().includes(term)
  );
  const { currentPage, totalPages, totalCount, paginatedData, setCurrentPage } = usePagination(filtered);

  function handleSearch(e: ChangeEvent<HTMLInputElement>) {
    setSearchTerm(e.target.value);
    setCurrentPage(1);
  }

  return (
    <>
      <PageHeader title="Otros datos" count={isLoading ? undefined : utilities?.length} description="Datos generales que usan los documentos y reportes del sistema." />
      {error ? (
        <ErrorMessage message={error.message} />
      ) : (
        <Table columns="minmax(0, 1fr) minmax(0, 2fr) 5rem" label="Otros datos">
          <Table.Toolbar>
            <SearchBar value={searchTerm} onChange={handleSearch} placeholder="Buscar dato" />
          </Table.Toolbar>
          <Table.Header>
            <div>Dato</div>
            <div>Valor</div>
            <div><span className="sr-only">Acciones</span></div>
          </Table.Header>
          <Table.Body
            isLoading={isLoading}
            data={paginatedData}
            render={(utility) => <OtherRow utility={utility} key={utility.id} />}
            empty={<TableEmpty title={searchTerm ? "Sin coincidencias" : "Aún no hay datos"} message={searchTerm ? "Prueba con otro texto." : ""} />}
          />
          <Table.Footer>
            <Pagination currentPage={currentPage} totalPages={totalPages} totalCount={totalCount} onPageChange={setCurrentPage} />
          </Table.Footer>
        </Table>
      )}
    </>
  );
}

export default OtherTable;
