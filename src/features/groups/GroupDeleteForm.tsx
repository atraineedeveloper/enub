import { useRef, useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import Button from "../../ui/Button";
import Heading from "../../ui/Heading";
import Row from "../../ui/Row";
import Spinner from "../../ui/Spinner";
import ErrorMessage from "../../ui/ErrorMessage";
import { forceDeleteGroup, getGroupSchedules } from "../../services/apiGroups";
import type { Group } from "./useGroups";

const cell = { padding: "0.6rem 0.8rem", borderBottom: "1px solid var(--color-grey-200)" };
const time = (value: string | null) => value?.slice(0, 5) ?? "—";

// Step 1 shows every schedule assignment the group has; step 2 asks for the
// reason and an explicit confirmation. The count shown in step 1 is sent to the
// database, which rejects the deletion if the schedules changed in between.
export default function GroupDeleteForm({ group, onCloseModal }: { group: Group; onCloseModal?: () => void }) {
  const queryClient = useQueryClient();
  const [step, setStep] = useState<"review" | "confirm">("review");
  const [initialVersion] = useState(group.version);
  const [reason, setReason] = useState("");
  const [confirmed, setConfirmed] = useState(false);
  const [failed, setFailed] = useState(false);
  const inFlight = useRef(false);
  const { data: schedules, isLoading, error } = useQuery({
    queryKey: ["group-schedules", group.id],
    queryFn: () => getGroupSchedules(group.id),
    retry: false,
    staleTime: 0,
  });
  const count = schedules?.length ?? 0;
  const mutation = useMutation({
    retry: false,
    mutationFn: () => forceDeleteGroup({ id: group.id, version: initialVersion }, reason, count),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["groups"] }),
        queryClient.invalidateQueries({ queryKey: ["group-audit"] }),
        queryClient.invalidateQueries({ queryKey: ["scheduleAssignments"] }),
        queryClient.invalidateQueries({ queryKey: ["my-schedule"] }),
      ]);
      toast.success(count > 0 ? `Grupo y ${count} horario(s) eliminados.` : "Grupo eliminado.");
      onCloseModal?.();
    },
    onError: async (err) => {
      setFailed(true);
      toast.error(err.message);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["groups"] }),
        queryClient.invalidateQueries({ queryKey: ["group-schedules", group.id] }),
      ]);
    },
    onSettled: () => { inFlight.current = false; },
  });
  const disabled = mutation.isPending || failed;

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (step !== "confirm" || !confirmed || disabled || inFlight.current) return;
    inFlight.current = true;
    mutation.mutate();
  }

  return (
    <form onSubmit={submit}>
      <Row>
        <Heading as="h3">Eliminar grupo</Heading>
        <p>Generación {group.year_of_admission} · {group.letter} · {group.degrees?.code ?? "Sin licenciatura"}</p>
        {step === "review" ? <>
          <p><strong>Advertencia 1 de 2 · Horarios asociados</strong></p>
          {isLoading ? <Spinner /> : error ? <ErrorMessage message={error.message} /> : count === 0 ? (
            <p>Este grupo no tiene horarios asociados.</p>
          ) : <>
            <p role="alert">Este grupo tiene <strong>{count}</strong> horario(s) asociado(s). Si continúas, se eliminarán junto con el grupo de todos los semestres.</p>
            <div style={{ overflow: "auto", maxHeight: "32rem" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left" }}>
                <caption style={{ textAlign: "left" }}>Horarios que se eliminarán</caption>
                <thead><tr>{["Semestre", "Día", "Hora", "Materia", "Docente"].map(label => <th key={label} scope="col" style={cell}>{label}</th>)}</tr></thead>
                <tbody>{(schedules ?? []).map(s => (
                  <tr key={s.id}>
                    <td style={cell}>{s.semesters ? `${s.semesters.school_year ?? ""} ${s.semesters.semester ?? ""}`.trim() || "—" : "—"}</td>
                    <td style={cell}>{s.weekday ?? "—"}</td>
                    <td style={cell}>{time(s.start_time)}–{time(s.end_time)}</td>
                    <td style={cell}>{s.subjects?.name ?? "—"}</td>
                    <td style={cell}>{s.workers?.name ?? "—"}</td>
                  </tr>
                ))}</tbody>
              </table>
            </div>
          </>}
          <Row type="horizontal">
            <Button type="button" variation="secondary" onClick={onCloseModal}>Cancelar</Button>
            <Button type="button" variation="danger" disabled={isLoading || !!error} onClick={() => setStep("confirm")}>Continuar</Button>
          </Row>
        </> : <>
          <p><strong>Advertencia 2 de 2 · Confirmar eliminación</strong></p>
          <p role="alert">
            Se eliminará definitivamente el grupo{count > 0 ? <> y sus <strong>{count}</strong> horario(s)</> : null}. Esta acción no se puede deshacer; quedará registrada en el historial administrativo.
          </p>
          <label htmlFor="group-delete-reason">Motivo administrativo</label>
          <textarea id="group-delete-reason" value={reason} onChange={e => setReason(e.target.value)} required maxLength={500} disabled={disabled} rows={3} />
          <label><input type="checkbox" checked={confirmed} onChange={e => setConfirmed(e.target.checked)} disabled={disabled} /> Confirmo la eliminación definitiva{count > 0 ? " del grupo y sus horarios" : ""}</label>
          {failed && <p role="alert">{mutation.error?.message} Cierra esta ventana y vuelve a intentarlo.</p>}
          <Row type="horizontal">
            <Button type="button" variation="secondary" disabled={mutation.isPending} onClick={() => { setStep("review"); setConfirmed(false); }}>Atrás</Button>
            <Button type="submit" variation="danger" disabled={disabled || !confirmed || !reason.trim()}>{mutation.isPending ? "Eliminando…" : "Eliminar definitivamente"}</Button>
          </Row>
        </>}
      </Row>
    </form>
  );
}
