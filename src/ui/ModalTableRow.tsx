import type { ReactNode } from "react";
import Table from "./Table";
import { useModal } from "./useModal";

interface ModalTableRowProps {
  opens: string;
  activateLabel: string;
  children: ReactNode;
}

// A table row whose click (or Enter) opens a Modal.Window of the enclosing
// <Modal>. Must be rendered inside that <Modal>.
function ModalTableRow({ opens, activateLabel, children }: ModalTableRowProps) {
  const { open } = useModal();
  return (
    <Table.Row onActivate={() => open(opens)} activateLabel={activateLabel}>
      {children}
    </Table.Row>
  );
}

export default ModalTableRow;
