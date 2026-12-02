import { useState, type ChangeEvent, type ReactNode } from "react";
import styled from "styled-components";
import SemesterRow from "./SemesterRow";
import { useSemesters } from "./useSemesters";
import ErrorMessage from "../../ui/ErrorMessage";
import PageHeader from "../../ui/PageHeader";
import SearchBar from "../../ui/SearchBar";
import { HiOutlineCalendarDays } from "react-icons/hi2";

const CardsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(22rem, 1fr));
  gap: 1.6rem;
`;

const Toolbar = styled.div`
  display: flex;
  margin-bottom: 1.6rem;
`;

const SkeletonCard = styled.div`
  height: 13rem;
  border-radius: 1.4rem;
  border: 1px solid var(--color-grey-200);
  background: linear-gradient(90deg, var(--color-grey-100) 0, var(--color-grey-50) 50%, var(--color-grey-100) 100%);
  background-size: 200% 100%;
  animation: semester-shimmer 1.2s linear infinite;
  @keyframes semester-shimmer { from { background-position: 200% 0; } to { background-position: -200% 0; } }
  @media (prefers-reduced-motion: reduce) { animation: none; }
`;

const EmptyState = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 1.2rem;
  padding: 6rem 2rem;
  color: var(--color-grey-400);
`;

const EmptyText = styled.p`
  font-size: 1.6rem;
  color: var(--color-grey-500);
`;

function SemesterTable({ actions }: { actions?: ReactNode }) {
  const { isLoading, semesters, error } = useSemesters();
  const [searchTerm, setSearchTerm] = useState("");

  const filtered = (semesters ?? []).filter(
    (sem) =>
      sem.semester!.toLowerCase().includes(searchTerm.toLowerCase()) ||
      sem.school_year!.toLowerCase().includes(searchTerm.toLowerCase())
  );

  function handleSearch(e: ChangeEvent<HTMLInputElement>) {
    setSearchTerm(e.target.value);
  }

  return (
    <>
      <PageHeader title="Semestres y horarios" count={isLoading ? undefined : semesters?.length} description="Elige un semestre para administrar los horarios de grupos y docentes." actions={actions} />
      {error ? <ErrorMessage message={error.message} /> : <>
      <Toolbar>
        <SearchBar value={searchTerm} onChange={handleSearch} placeholder="Buscar por semestre o ciclo escolar" label="Buscar semestre" />
      </Toolbar>
      {isLoading ? (
        <CardsGrid aria-busy="true">{Array.from({ length: 4 }, (_, i) => <SkeletonCard key={i} />)}</CardsGrid>
      ) : filtered.length === 0 ? (
        <EmptyState>
          <HiOutlineCalendarDays size={40} aria-hidden="true" />
          <EmptyText>
            {searchTerm
              ? "No se encontraron semestres con esa búsqueda."
              : "No hay semestres registrados aún."}
          </EmptyText>
        </EmptyState>
      ) : (
        <CardsGrid>
          {filtered.map((semester) => (
            <SemesterRow semester={semester} key={semester.id} />
          ))}
        </CardsGrid>
      )}
      </>}
    </>
  );
}

export default SemesterTable;
