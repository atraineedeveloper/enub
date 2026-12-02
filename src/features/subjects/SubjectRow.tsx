import Table from "../../ui/Table";
import Menus from "../../ui/Menus";
import { HiPencil } from "react-icons/hi2";
import type { Subject } from "./useSubjects";

interface SubjectRowProps {
  subject: Subject;
}

function SubjectRow({ subject }: SubjectRowProps) {
  const {
    id,
    semester,
    name,
    credits,
    hours_per_week,
    hours_per_semester,
    degrees,
    study_programs,
  } = subject;

  return (
    <Table.Row>
      <p>{name}</p>
      <p>{semester ?? "—"}</p>
      <p data-narrow="hide">{credits}</p>
      <p data-narrow="hide">{hours_per_week}</p>
      <p data-narrow="hide">{hours_per_semester}</p>
      <p data-narrow="hide">{study_programs?.year ?? "—"}</p>
      <p>{degrees?.code ?? "—"}</p>
      <Menus>
        <Menus.Menu>
          <Menus.Toggle id={id} />
          <Menus.List id={id}>
            <Menus.Button icon={<HiPencil />}>Editar</Menus.Button>
          </Menus.List>
        </Menus.Menu>
      </Menus>
    </Table.Row>
  );
}

export default SubjectRow;
