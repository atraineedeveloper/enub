import ModalTableRow from "../../ui/ModalTableRow";
import Modal from "../../ui/Modal";
import Menus from "../../ui/Menus";
import CreateEditStateRoleForm from "./CreateEditStateRoleForm";
import { HiPencil } from "react-icons/hi2";
import type { StateRole } from "./useStateRoles";

interface StateRoleRowProps {
  role: StateRole;
}

function StateRoleRow({ role }: StateRoleRowProps) {
  return (
    <Modal>
      <ModalTableRow opens="state-role-form" activateLabel={`Editar rol estatal ${role.role ?? ""}`}>
        <p>{role.role}</p>
        <p>{role.name_worker}</p>
        <Menus>
          <Menus.Menu>
            <Menus.Toggle id={role.id} />
            <Menus.List id={role.id}>
              <Modal.Open opens="state-role-form">
                <Menus.Button icon={<HiPencil />}>Editar</Menus.Button>
              </Modal.Open>
            </Menus.List>
          </Menus.Menu>
        </Menus>
      </ModalTableRow>
      <Modal.Window name="state-role-form">
        <CreateEditStateRoleForm stateRoleToEdit={role} />
      </Modal.Window>
    </Modal>
  );
}

export default StateRoleRow;
