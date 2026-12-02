import ModalTableRow from "../../ui/ModalTableRow";
import Modal from "../../ui/Modal";
import Menus from "../../ui/Menus";
import CreateEditStudyProgramForm from "./CreateEditStudyProgramForm";
import { HiPencil } from "react-icons/hi2";
import type { StudyProgram } from "./useStudyPrograms";

interface StudyProgramRowProps {
  program: StudyProgram;
}

function StudyProgramRow({ program }: StudyProgramRowProps) {
  return (
    <Modal>
      <ModalTableRow opens="study-program-form" activateLabel={`Editar ${program.name ?? "programa de estudio"}`}>
        <p>{program.name}</p>
        <p>{program.year}</p>
        <Menus>
          <Menus.Menu>
            <Menus.Toggle id={program.id} />
            <Menus.List id={program.id}>
              <Modal.Open opens="study-program-form">
                <Menus.Button icon={<HiPencil />}>Editar</Menus.Button>
              </Modal.Open>
            </Menus.List>
          </Menus.Menu>
        </Menus>
      </ModalTableRow>
      <Modal.Window name="study-program-form">
        <CreateEditStudyProgramForm programToEdit={program} />
      </Modal.Window>
    </Modal>
  );
}

export default StudyProgramRow;
