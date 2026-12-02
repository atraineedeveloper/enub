import { useRef, useState } from "react";
import styled from "styled-components";
import ModalTableRow from "../../ui/ModalTableRow";
import StatusPill from "../../ui/StatusPill";
import Modal from "../../ui/Modal";
import Menus from "../../ui/Menus";
import CreateEditWorkerForm from "./CreateEditWorkerForm";
import LinkWorkerAccountForm from "./LinkWorkerAccountForm";
import UpdateWorkerAccessEmailDialog from "./UpdateWorkerAccessEmailDialog";
import { getProfilePicturePublicUrl } from "../../services/apiWorkers";
import {
  HiDocumentText,
  HiOutlineDocumentText,
  HiEnvelope,
  HiLink,
  HiPaperAirplane,
  HiPencil,
  HiUserPlus,
} from "react-icons/hi2";
import { useNavigate } from "react-router-dom";
import { useProfile } from "../authentication/useProfile";
import { useCreateWorkerAccount } from "../authentication/useCreateWorkerAccount";
import { useResendWorkerAccessLink } from "../authentication/useResendWorkerAccessLink";
import { useUpdateWorkerAccessEmail } from "../authentication/useUpdateWorkerAccessEmail";
import { useLinkedWorkerAccounts } from "./useLinkedWorkerAccounts";
import type { Worker } from "./useWorkers";

const Person = styled.div`
  display: flex;
  align-items: center;
  gap: 1.2rem;
  min-width: 0;
  .text { display: grid; min-width: 0; }
  .name { font-weight: 600; color: var(--color-grey-800); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .sub { font-size: 1.2rem; color: var(--color-grey-400); font-variant-numeric: tabular-nums; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
`;

const Img = styled.img`
  display: block;
  width: 3.6rem;
  height: 3.6rem;
  border-radius: 50%;
  object-fit: cover;
  flex-shrink: 0;
`;

const Avatar = styled.div`
  display: grid;
  place-items: center;
  width: 3.6rem;
  height: 3.6rem;
  border-radius: 50%;
  background-color: color-mix(in oklab, var(--color-brand-600) 12%, var(--color-grey-0));
  color: var(--color-accent-text);
  font-size: 1.2rem;
  font-weight: 700;
  flex-shrink: 0;
`;

const Actions = styled.div`
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 0.2rem;
`;

const IconAction = styled.button`
  display: grid;
  place-items: center;
  width: 3.2rem;
  height: 3.2rem;
  border-radius: 0.8rem;
  border: 1px solid transparent;
  background: none;
  color: var(--color-grey-500);
  svg { width: 1.8rem; height: 1.8rem; }
  &:hover { border-color: var(--color-grey-200); background: var(--color-grey-0); color: var(--color-grey-800); }
`;

const TYPE_LABELS: Record<string, string> = {
  Maestro: "Maestro",
  Administrativo: "Administrativo",
  Contratacion: "Contratación",
};

interface WorkerRowProps {
  worker: Worker;
}

function WorkerRow({ worker }: WorkerRowProps) {
  const navigate = useNavigate();
  const { isAdmin } = useProfile();
  const { createAccount } = useCreateWorkerAccount();
  const { resendAccessLink } = useResendWorkerAccessLink();
  const {
    isUpdatingAccessEmail,
    updateAccessEmail,
    updateAccessEmailResult,
    resetUpdateAccessEmail,
  } = useUpdateWorkerAccessEmail();
  const { linkedWorkerIds, isLoading: isLoadingLinkedAccounts } =
    useLinkedWorkerAccounts();
  const { profile_picture, name, type_worker, status, email, RFC } = worker;
  const profilePictureUrl = getProfilePicturePublicUrl(profile_picture);
  const isLinked = linkedWorkerIds.has(worker.id);
  const hasEmail = Boolean(email?.trim());

  const [isAccessEmailDialogOpen, setIsAccessEmailDialogOpen] = useState(false);
  // The toggle button itself -- not the portaled dropdown menu item that
  // opens the dialog and unmounts immediately after -- is the one always-
  // mounted, stable control this row can restore focus to on close.
  const toggleRef = useRef<HTMLButtonElement>(null);
  const initials = name
    ?.split(" ")
    .slice(0, 2)
    .map((n) => n[0])
    .join("")
    .toUpperCase();

  return (
    <Modal>
      <ModalTableRow opens="worker-form" activateLabel={`Editar a ${name ?? "trabajador"}`}>
        <Person>
          {profile_picture ? <Img src={profilePictureUrl} alt="" /> : <Avatar aria-hidden="true">{initials}</Avatar>}
          <div className="text">
            <span className="name">{name}</span>
            {(RFC || email) && <span className="sub">{RFC || email}</span>}
          </div>
        </Person>
        <p>{TYPE_LABELS[type_worker ?? ""] ?? type_worker ?? "—"}</p>
        <div><StatusPill $tone={status === 1 ? "ok" : "off"}>{status === 1 ? "Activo" : "Inactivo"}</StatusPill></div>
        <Actions>
        <IconAction type="button" aria-label={`Documentos de ${name ?? "trabajador"}`} title="Documentos"
          onClick={() => navigate(`/workers/${worker.id}/documents`)}>
          <HiOutlineDocumentText aria-hidden="true" />
        </IconAction>
        <Menus>
          <Menus.Menu>
            <Menus.Toggle ref={toggleRef} id={worker.id} />
            <Menus.List id={worker.id}>
              <Menus.Button
                icon={<HiDocumentText />}
                onClick={() => navigate(`/workers/${worker.id}/documents`)}
              >
                Documentos
              </Menus.Button>
              <Modal.Open opens="worker-form">
                <Menus.Button icon={<HiPencil />}>Editar</Menus.Button>
              </Modal.Open>
              {isAdmin && !isLoadingLinkedAccounts && !isLinked && hasEmail && (
                <Menus.Button
                  icon={<HiUserPlus />}
                  onClick={() => createAccount({ workerId: worker.id })}
                >
                  Crear cuenta de acceso
                </Menus.Button>
              )}
              {isAdmin && !isLoadingLinkedAccounts && isLinked && (
                <Menus.Button
                  icon={<HiPaperAirplane />}
                  onClick={() => resendAccessLink({ workerId: worker.id })}
                >
                  Reenviar enlace de acceso
                </Menus.Button>
              )}
              {isAdmin && !isLoadingLinkedAccounts && isLinked && (
                <Menus.Button
                  icon={<HiEnvelope />}
                  disabled={isUpdatingAccessEmail}
                  onClick={() => setIsAccessEmailDialogOpen(true)}
                >
                  Actualizar correo de acceso
                </Menus.Button>
              )}
              {isAdmin && !isLoadingLinkedAccounts && !isLinked && (
                <Modal.Open opens="link-worker-account-form">
                  <Menus.Button icon={<HiLink />}>
                    Vincular cuenta existente
                  </Menus.Button>
                </Modal.Open>
              )}
            </Menus.List>
          </Menus.Menu>
        </Menus>
        </Actions>
      </ModalTableRow>
      <Modal.Window name="worker-form" wide title="Editar trabajador">
        <CreateEditWorkerForm workerToEdit={worker} />
      </Modal.Window>
      {isAdmin && (
        <Modal.Window name="link-worker-account-form">
          <LinkWorkerAccountForm workerId={worker.id} />
        </Modal.Window>
      )}
      {isAdmin && (
        <UpdateWorkerAccessEmailDialog
          isOpen={isAccessEmailDialogOpen}
          onRequestClose={() => setIsAccessEmailDialogOpen(false)}
          triggerRef={toggleRef}
          workerId={worker.id}
          workerName={name}
          workerEmail={email}
          isUpdatingAccessEmail={isUpdatingAccessEmail}
          updateAccessEmail={updateAccessEmail}
          updateAccessEmailResult={updateAccessEmailResult}
          resetUpdateAccessEmail={resetUpdateAccessEmail}
        />
      )}
    </Modal>
  );
}

export default WorkerRow;
