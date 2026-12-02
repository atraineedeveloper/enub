import { useState } from "react";
import { HiOutlineClock, HiOutlinePlus } from "react-icons/hi2";
import GroupTable from "../../features/groups/GroupTable";
import Button from "../../ui/Button";
import CreateGroupForm from "../../features/groups/CreateGroupForm";
import GroupAudit from "../../features/groups/GroupAudit";
import { useProfile } from "../../features/authentication/useProfile";

function Groups() {
  const { isStaffOrAdmin, isAdmin } = useProfile();
  const [showAudit, setShowAudit] = useState(false);
  const [showFormGroup, setShowFormGroup] = useState(false);
  const actions = (
    <>
      {isAdmin && (
        <Button variation="secondary" onClick={() => setShowAudit((v) => !v)} aria-expanded={showAudit}>
          <HiOutlineClock aria-hidden="true" /> {showAudit ? "Ocultar historial" : "Historial"}
        </Button>
      )}
      {isStaffOrAdmin && (
        <Button onClick={() => setShowFormGroup((v) => !v)} aria-expanded={showFormGroup}>
          <HiOutlinePlus aria-hidden="true" /> {showFormGroup ? "Cerrar formulario" : "Agregar grupo"}
        </Button>
      )}
    </>
  );
  return (
    <GroupTable actions={actions}>
      {isAdmin && showAudit && <div style={{ marginBottom: "2rem" }}><GroupAudit /></div>}
      {isStaffOrAdmin && showFormGroup && <div style={{ marginBottom: "2rem" }}><CreateGroupForm /></div>}
    </GroupTable>
  );
}

export default Groups;
