import { useState, type ChangeEvent } from "react";
import SubjectRow from "./SubjectRow";
import { useSubjects } from "./useSubjects";
import Table, { TableEmpty } from "../../ui/Table";
import ErrorMessage from "../../ui/ErrorMessage";
import { usePagination } from "../../hooks/usePagination";
import Pagination from "../../ui/Pagination";
import SearchBar from "../../ui/SearchBar";
import PageHeader from "../../ui/PageHeader";

function SubjectTable() {
  const { isLoading, subjects, error } = useSubjects();
  const [searchTerm, setSearchTerm] = useState("");
  const filtered = (subjects ?? []).filter((subject) => (subject.name ?? "").toLowerCase().includes(searchTerm.toLowerCase()));
  const { currentPage, totalPages, totalCount, paginatedData, setCurrentPage } = usePagination(filtered);

  function handleSearch(e: ChangeEvent<HTMLInputElement>) {
    setSearchTerm(e.target.value);
    setCurrentPage(1);
  }

  return (
    <>
      <PageHeader title="Asignaturas" count={isLoading ? undefined : subjects?.length} description="Materias por semestre, con créditos, horas, plan de estudio y licenciatura." />
      {error ? (
        <ErrorMessage message={error.message} />
      ) : (
        <Table columns="minmax(0, 2.4fr) 0.8fr 0.8fr 0.9fr 1fr 0.8fr 0.8fr 5rem" label="Asignaturas">
          <Table.Toolbar>
            <SearchBar value={searchTerm} onChange={handleSearch} placeholder="Buscar asignatura" />
          </Table.Toolbar>
          <Table.Header>
            <div>Nombre</div>
            <div>Semestre</div>
            <div>Créditos</div>
            <div title="Horas por semana">Horas/semana</div>
            <div title="Horas por semestre">Horas/semestre</div>
            <div>Plan</div>
            <div>Licenciatura</div>
            <div><span className="sr-only">Acciones</span></div>
          </Table.Header>
          <Table.Body
            isLoading={isLoading}
            data={paginatedData}
            render={(subject) => <SubjectRow subject={subject} key={subject.id} />}
            empty={<TableEmpty title={searchTerm ? "Sin coincidencias" : "Aún no hay asignaturas"} message={searchTerm ? "Prueba con otro nombre." : ""} />}
          />
          <Table.Footer>
            <Pagination currentPage={currentPage} totalPages={totalPages} totalCount={totalCount} onPageChange={setCurrentPage} />
          </Table.Footer>
        </Table>
      )}
    </>
  );
}

export default SubjectTable;
