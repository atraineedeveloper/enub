import { useState, type ChangeEvent } from "react";
import { useStudyPrograms } from "./useStudyPrograms";
import Table, { TableEmpty } from "../../ui/Table";
import StudyProgramRow from "./StudyProgramRow";
import ErrorMessage from "../../ui/ErrorMessage";
import { usePagination } from "../../hooks/usePagination";
import Pagination from "../../ui/Pagination";
import SearchBar from "../../ui/SearchBar";
import PageHeader from "../../ui/PageHeader";

function StudyProgramsTable() {
  const { isLoading, studyPrograms, error } = useStudyPrograms();
  const [searchTerm, setSearchTerm] = useState("");
  const filtered = (studyPrograms ?? []).filter((program) => (program.name ?? "").toLowerCase().includes(searchTerm.toLowerCase()));
  const { currentPage, totalPages, totalCount, paginatedData, setCurrentPage } = usePagination(filtered);

  function handleSearch(e: ChangeEvent<HTMLInputElement>) {
    setSearchTerm(e.target.value);
    setCurrentPage(1);
  }

  return (
    <>
      <PageHeader title="Programas de estudio" count={isLoading ? undefined : studyPrograms?.length} description="Planes de estudio registrados. Haz clic en uno para editarlo." />
      {error ? (
        <ErrorMessage message={error.message} />
      ) : (
        <Table columns="minmax(0, 2fr) 10rem 5rem" label="Programas de estudio">
          <Table.Toolbar>
            <SearchBar value={searchTerm} onChange={handleSearch} placeholder="Buscar plan de estudio" />
          </Table.Toolbar>
          <Table.Header>
            <div>Nombre</div>
            <div>Año</div>
            <div><span className="sr-only">Acciones</span></div>
          </Table.Header>
          <Table.Body
            isLoading={isLoading}
            data={paginatedData}
            render={(program) => <StudyProgramRow program={program} key={program.id} />}
            empty={<TableEmpty title={searchTerm ? "Sin coincidencias" : "Aún no hay programas de estudio"} message={searchTerm ? "Prueba con otro nombre." : ""} />}
          />
          <Table.Footer>
            <Pagination currentPage={currentPage} totalPages={totalPages} totalCount={totalCount} onPageChange={setCurrentPage} />
          </Table.Footer>
        </Table>
      )}
    </>
  );
}

export default StudyProgramsTable;
