import ModalTableRow from "../../ui/ModalTableRow";
import Modal from "../../ui/Modal";
import Menus from "../../ui/Menus";
import capitalizeName from "../../helpers/capitalizeFirstLetter";
import CreateEditRoleForm from "./CreateEditRoleForm";
import { HiPencil } from "react-icons/hi2";
import type { Role } from "./useRoles";

interface RoleRowProps {
  role: Role;
}

function RoleRow({ role }: RoleRowProps) {
  return (
    <Modal>
      <ModalTableRow opens="role-form" activateLabel={`Editar rol ${role.role ?? ""}`}>
        <p>{role.role}</p>
        <p>{capitalizeName(role.workers!.name)}</p>
        <Menus>
          <Menus.Menu>
            <Menus.Toggle id={role.id} />
            <Menus.List id={role.id}>
              <Modal.Open opens="role-form">
                <Menus.Button icon={<HiPencil />}>Editar</Menus.Button>
              </Modal.Open>
            </Menus.List>
          </Menus.Menu>
        </Menus>
      </ModalTableRow>
      <Modal.Window name="role-form">
        <CreateEditRoleForm roleToEdit={role} />
      </Modal.Window>
    </Modal>
  );
}

export default RoleRow;
