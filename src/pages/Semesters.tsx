import { HiOutlinePlus } from "react-icons/hi2";
import SemesterTable from "../features/semesters/SemesterTable";
import Button from "../ui/Button";
import Modal from "../ui/Modal";
import CreateSemesterForm from "../features/semesters/CreateSemesterForm";

function Semesters() {
  return (
    <SemesterTable
      actions={
        <Modal>
          <Modal.Open opens="create-semester">
            <Button><HiOutlinePlus aria-hidden="true" /> Agregar semestre</Button>
          </Modal.Open>
          <Modal.Window name="create-semester">
            <CreateSemesterForm />
          </Modal.Window>
        </Modal>
      }
    />
  );
}

export default Semesters;
