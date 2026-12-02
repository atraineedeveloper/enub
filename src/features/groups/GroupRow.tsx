import Table from "../../ui/Table";
import Menus from "../../ui/Menus";
import Modal from "../../ui/Modal";
import ModalTableRow from "../../ui/ModalTableRow";
import StatusPill from "../../ui/StatusPill";
import { HiPencil, HiArchiveBox, HiArrowUturnLeft, HiTrash } from "react-icons/hi2";
import type { Group } from "./useGroups";
import GroupActionForm from "./GroupActionForm";
import GroupDeleteForm from "./GroupDeleteForm";
import { useProfile } from "../authentication/useProfile";

export default function GroupRow({ group }: { group: Group }) {
  const { id, year_of_admission, letter, degrees, archived_at } = group;
  const { isStaffOrAdmin, isAdmin } = useProfile();
  const cells = (
    <>
      <p>Generación {year_of_admission}</p>
      <p>{letter}</p>
      <p title={degrees?.name ?? undefined}>{degrees?.code ?? "—"}</p>
      <div><StatusPill $tone={archived_at ? "off" : "ok"}>{archived_at ? "Archivado" : "Activo"}</StatusPill></div>
    </>
  );
  if (!isStaffOrAdmin) {
    return <Table.Row>{cells}<span /></Table.Row>;
  }
  return (
    <Modal>
      <ModalTableRow opens={`edit-group-${id}`} activateLabel={`Editar grupo ${year_of_admission} ${letter}`}>
        {cells}
        <Menus>
          <Menus.Menu>
            <Menus.Toggle id={id} />
            <Menus.List id={id}>
              <Modal.Open opens={`edit-group-${id}`}><Menus.Button icon={<HiPencil />}>Editar</Menus.Button></Modal.Open>
              {archived_at ? <Modal.Open opens={`restore-group-${id}`}><Menus.Button icon={<HiArrowUturnLeft />}>Reactivar</Menus.Button></Modal.Open> : <Modal.Open opens={`archive-group-${id}`}><Menus.Button icon={<HiArchiveBox />}>Archivar</Menus.Button></Modal.Open>}
              {isAdmin && <Modal.Open opens={`delete-group-${id}`}><Menus.Button icon={<HiTrash />}>Eliminar</Menus.Button></Modal.Open>}
            </Menus.List>
          </Menus.Menu>
        </Menus>
      </ModalTableRow>
      <Modal.Window name={`edit-group-${id}`} title="Editar grupo"><GroupActionForm group={group} action="edit" /></Modal.Window>
      <Modal.Window name={`archive-group-${id}`} title="Archivar grupo"><GroupActionForm group={group} action="archive" /></Modal.Window>
      <Modal.Window name={`restore-group-${id}`} title="Reactivar grupo"><GroupActionForm group={group} action="restore" /></Modal.Window>
      <Modal.Window name={`delete-group-${id}`} title="Eliminar grupo"><GroupDeleteForm group={group} /></Modal.Window>
    </Modal>
  );
}
