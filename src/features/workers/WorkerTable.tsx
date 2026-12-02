import { useMemo, useState, type ChangeEvent } from "react";
import { HiOutlinePlus } from "react-icons/hi2";
import Table, { TableEmpty } from "../../ui/Table";
import { useWorkers } from "./useWorkers";
import WorkerRow from "./WorkerRow";
import Modal from "../../ui/Modal";
import Button from "../../ui/Button";
import CreateEditWorkerForm from "./CreateEditWorkerForm";
import ErrorMessage from "../../ui/ErrorMessage";
import { usePagination } from "../../hooks/usePagination";
import Pagination from "../../ui/Pagination";
import SearchBar from "../../ui/SearchBar";
import PageHeader from "../../ui/PageHeader";
import FilterChips from "../../ui/FilterChips";

type WorkerFilter = "all" | "Maestro" | "Administrativo" | "Contratacion" | "inactive";

function WorkerTable() {
  const { isLoading, workers, error } = useWorkers({ fullDetails: true });
  const [searchTerm, setSearchTerm] = useState("");
  const [filter, setFilter] = useState<WorkerFilter>("all");
  const all = useMemo(() => workers ?? [], [workers]);
  const filtered = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    return all.filter((worker) => {
      const matchesFilter = filter === "all" || (filter === "inactive" ? worker.status !== 1 : worker.type_worker === filter);
      return matchesFilter && (worker.name ?? "").toLowerCase().includes(term);
    });
  }, [all, searchTerm, filter]);
  const { currentPage, totalPages, totalCount, paginatedData, setCurrentPage } = usePagination(filtered);
  const count = (predicate: (w: (typeof all)[number]) => boolean) => all.filter(predicate).length;

  function handleSearch(e: ChangeEvent<HTMLInputElement>) {
    setSearchTerm(e.target.value);
    setCurrentPage(1);
  }

  return (
    <>
      <PageHeader
        title="Trabajadores"
        count={isLoading ? undefined : all.length}
        description="Expedientes del personal docente, administrativo y por contrato."
        actions={
          <Modal>
            <Modal.Open opens="create-worker-form">
              <Button><HiOutlinePlus aria-hidden="true" /> Añadir trabajador</Button>
            </Modal.Open>
            <Modal.Window name="create-worker-form" wide title="Nuevo trabajador">
              <CreateEditWorkerForm />
            </Modal.Window>
          </Modal>
        }
      />
      {error ? (
        <ErrorMessage message={error.message} />
      ) : (
        <Table columns="minmax(0, 2.6fr) 1fr 1fr 9rem" label="Trabajadores">
          <Table.Toolbar>
            <SearchBar value={searchTerm} onChange={handleSearch} placeholder="Buscar por nombre" label="Buscar trabajador" />
            <FilterChips<WorkerFilter>
              label="Filtrar por tipo"
              value={filter}
              onChange={(value) => { setFilter(value); setCurrentPage(1); }}
              options={[
                { value: "all", label: "Todos", count: all.length },
                { value: "Maestro", label: "Maestros", count: count((w) => w.type_worker === "Maestro") },
                { value: "Administrativo", label: "Administrativos", count: count((w) => w.type_worker === "Administrativo") },
                { value: "Contratacion", label: "Contratación", count: count((w) => w.type_worker === "Contratacion") },
                { value: "inactive", label: "Inactivos", count: count((w) => w.status !== 1) },
              ]}
            />
          </Table.Toolbar>
          <Table.Header>
            <div>Nombre</div>
            <div>Tipo</div>
            <div>Estado</div>
            <div><span className="sr-only">Acciones</span></div>
          </Table.Header>
          <Table.Body
            isLoading={isLoading}
            data={paginatedData}
            render={(worker) => <WorkerRow worker={worker} key={worker.id} />}
            empty={
              all.length ? (
                <TableEmpty title="No hay trabajadores que coincidan" message="Revisa la búsqueda o quita los filtros para ver a todo el personal."
                  action={<Button variation="secondary" size="small" onClick={() => { setSearchTerm(""); setFilter("all"); }}>Quitar filtros</Button>} />
              ) : (
                <TableEmpty title="Aún no hay trabajadores" message="Usa “Añadir trabajador” para crear el primer expediente." />
              )
            }
          />
          <Table.Footer>
            <Pagination currentPage={currentPage} totalPages={totalPages} totalCount={totalCount} onPageChange={setCurrentPage} />
          </Table.Footer>
        </Table>
      )}
    </>
  );
}

export default WorkerTable;
