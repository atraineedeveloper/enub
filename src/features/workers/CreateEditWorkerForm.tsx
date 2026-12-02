import type { WorkerFormValues } from "./workerFormValues";
import { useCallback, useContext, useEffect, useId, useRef, useState, type DragEvent, type KeyboardEvent } from "react";
import { useFieldArray, useForm, type FieldErrors } from "react-hook-form";
import { HiOutlineArrowUpTray, HiOutlinePlus, HiOutlineTrash, HiCheck } from "react-icons/hi2";
import Button from "../../ui/Button";
import { ModalCloseGuardContext } from "../../ui/ModalContext";
import { useEditWorker } from "./useEditWorker";
import { useCreateWorker } from "./useCreateWorker";
import { getProfilePicturePublicUrl } from "../../services/apiWorkers";
import type { WorkerWithDetails } from "./useWorkers";
import { selectChangedWorkerRelations } from "./workerEditRelations";
import { WORKER_FORM_SECTIONS, type WorkerFormSectionId } from "./workerFormSections";
import {
  admissionRowError, countDirtyFields, emailWarning, phoneWarning, plazaRowError, postCodeWarning, rfcWarning, seniorityLabel, workerInitials,
} from "./workerFormRules";
import {
  WorkerForm, TopBar, SaveState, Workspace, Rail, IdCard, Avatar, LinkButton, Chips, Chip, Progress, SectionIndex, IndexLink,
  MobileHeader, MobileChips, MobileChip, ScrollArea, ErrorSummary, Block, FieldGrid, Field, FieldSet, ChoiceCards, Choice, Switch,
  Pills, RowList, RowCard, AdmissionLine, Seniority, IconButton, AddRowButton, Footer, DiscardOverlay, HiddenInput,
} from "./workerFormStyles";

function normalizeSustenanceTypeForForm(value = "") {
  const normalizedValue = value.trim().toLowerCase();
  if (normalizedValue === "estatal") return "Estatal";
  if (normalizedValue === "federal") return "Federal";
  return "";
}

const REQUIRED_FIELDS = ["name", "RFC", "street", "neighborhood", "post_code", "city", "state", "specialty", "type_worker"] as const;
const FIELD_LABELS: Partial<Record<keyof WorkerFormValues, string>> = {
  name: "Nombre completo", RFC: "RFC", phone: "Teléfono", email: "Correo", street: "Calle y número", neighborhood: "Colonia",
  post_code: "Código postal", city: "Ciudad", state: "Estado", specialty: "Especialidad", type_worker: "Tipo de trabajador",
  profile_picture_file: "Foto",
};
const SECTION_COPY: Record<WorkerFormSectionId, { short: string; description: string }> = {
  identity: { short: "Personales", description: "Como aparecen en documentos oficiales." },
  contact: { short: "Contacto", description: "Para localizar al trabajador." },
  employment: { short: "Laboral", description: "Perfil y situación en la escuela." },
  relations: { short: "Plazas", description: "Claves de pago y fechas de ingreso. Las filas vacías se ignoran." },
};
const WORKER_TYPES = [
  { value: "Maestro", label: "Maestro", description: "Docencia frente a grupo" },
  { value: "Administrativo", label: "Administrativo", description: "Administrativo y de apoyo" },
  { value: "Contratacion", label: "Contratación", description: "Por contrato" },
];
const WORKER_TYPE_LABELS: Record<string, string> = { Maestro: "Maestro", Administrativo: "Administrativo", Contratacion: "Contratación" };
const ADMISSION_TYPES = ["SEP", "EDO", "FED", "RAMA"];
const REQUIRED_MESSAGE = "Este dato es obligatorio.";

type SectionState = "done" | "error" | "pending";

interface CreateEditWorkerFormProps {
  workerToEdit?: Partial<WorkerWithDetails>;
  onCloseModal?: () => void;
}

function CreateEditWorkerForm({ workerToEdit = {}, onCloseModal }: CreateEditWorkerFormProps) {
  const formId = useId();
  const sectionDomId = (id: WorkerFormSectionId) => `${formId}-${id}`;
  const scrollRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const keepEditingRef = useRef<HTMLButtonElement>(null);
  const [activeSection, setActiveSection] = useState<WorkerFormSectionId>("identity");
  const [submitAttempted, setSubmitAttempted] = useState(false);
  const [confirmDiscard, setConfirmDiscard] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [newPicturePreviewUrl, setNewPicturePreviewUrl] = useState("");

  const { id: editId, ...editValues } = workerToEdit;
  const isEditSession = Boolean(editId);
  const { isEditing, editWorker } = useEditWorker();
  const { isCreating, createWorker } = useCreateWorker();
  const isWorking = isEditing || isCreating;
  const currentProfilePictureUrl = workerToEdit.profile_picture ? getProfilePicturePublicUrl(workerToEdit.profile_picture) : "";

  const { register, handleSubmit, reset, control, formState, watch, setValue, getValues, trigger } = useForm<WorkerFormValues>({
    shouldFocusError: false,
    shouldUnregister: false,
    defaultValues: isEditSession
      ? {
          ...editValues,
          sustenance_plazas:
            editValues.sustenance_plazas && editValues.sustenance_plazas.length > 0
              ? editValues.sustenance_plazas.map((plaza) => ({ ...plaza, sustenance: normalizeSustenanceTypeForForm(plaza?.sustenance ?? "") }))
              : [{ sustenance: "", payment_key: "", plaza: "" }],
          date_of_admissions:
            editValues.date_of_admissions && editValues.date_of_admissions.length > 0
              ? editValues.date_of_admissions.map((d) => ({ type: d.type ?? "", date_of_admission: d.date_of_admission ?? "" }))
              : [{ type: "", date_of_admission: "" }],
        }
      : {
          status: 1,
          sustenance_plazas: [{ sustenance: "", payment_key: "", plaza: "" }],
          date_of_admissions: [{ type: "", date_of_admission: "" }],
        },
  });
  const { errors, dirtyFields, isSubmitted } = formState;
  const { fields: plazaFields, append, remove } = useFieldArray({ control, name: "sustenance_plazas" });
  const { fields: dateFields, append: appendDate, remove: removeDate } = useFieldArray({ control, name: "date_of_admissions" });

  const values = watch();
  const dirtyCount = countDirtyFields(dirtyFields);
  // formState.isDirty also flips for the hidden photo inputs on open, so
  // "has changes" is based on the fields the user actually changed.
  const isDirty = dirtyCount > 0;

  // Photo -------------------------------------------------------------
  const profilePictureField = register("profile_picture_file", {
    validate: (fileList) => {
      const selectedFile = fileList?.[0];
      if (!selectedFile) return true;
      if (!selectedFile.type.startsWith("image/")) return "Elige un archivo de imagen.";
      return selectedFile.size <= 5 * 1024 * 1024 || "La foto debe pesar máximo 5 MB.";
    },
    onChange: () => setValue("remove_profile_picture", false, { shouldDirty: true }),
  });
  const removeProfilePictureField = register("remove_profile_picture");
  const selectedProfilePicture = values.profile_picture_file;
  const removeCurrentProfilePicture = Boolean(values.remove_profile_picture);
  const visiblePictureUrl = removeCurrentProfilePicture ? "" : newPicturePreviewUrl || currentProfilePictureUrl;

  useEffect(() => {
    const selectedFile = selectedProfilePicture?.[0];
    if (!selectedFile) {
      setNewPicturePreviewUrl("");
      return;
    }
    const temporaryUrl = URL.createObjectURL(selectedFile);
    setNewPicturePreviewUrl(temporaryUrl);
    return () => URL.revokeObjectURL(temporaryUrl);
  }, [selectedProfilePicture]);

  function openFilePicker() {
    if (!isWorking) fileInputRef.current?.click();
  }
  function handleRemovePicture() {
    if (fileInputRef.current) fileInputRef.current.value = "";
    setValue("profile_picture_file", null, { shouldDirty: true });
    if (workerToEdit.profile_picture) setValue("remove_profile_picture", true, { shouldDirty: true });
  }
  function handleRestorePicture() {
    setValue("remove_profile_picture", false, { shouldDirty: true });
  }
  function handleDrop(event: DragEvent<HTMLButtonElement>) {
    event.preventDefault();
    setDragging(false);
    if (isWorking || !event.dataTransfer.files.length) return;
    setValue("profile_picture_file", event.dataTransfer.files, { shouldDirty: true, shouldValidate: true });
    setValue("remove_profile_picture", false, { shouldDirty: true });
  }
  const dropHandlers = {
    onDragOver: (event: DragEvent<HTMLButtonElement>) => { event.preventDefault(); setDragging(true); },
    onDragLeave: () => setDragging(false),
    onDrop: handleDrop,
  };

  // Sections, progress and errors -------------------------------------
  const requiredDone = REQUIRED_FIELDS.filter((field) => String(values[field] ?? "").trim() !== "").length;
  const sectionErrorCount = (id: WorkerFormSectionId) => {
    const section = WORKER_FORM_SECTIONS.find((s) => s.id === id)!;
    return section.fields.reduce((sum, field) => {
      const error = errors[field];
      if (!error) return sum;
      if (Array.isArray(error)) return sum + error.filter(Boolean).length;
      return sum + 1;
    }, 0);
  };
  const sectionState = (id: WorkerFormSectionId): SectionState => {
    if (submitAttempted && sectionErrorCount(id) > 0) return "error";
    const section = WORKER_FORM_SECTIONS.find((s) => s.id === id)!;
    const requiredInSection = section.fields.filter((f) => (REQUIRED_FIELDS as readonly string[]).includes(f));
    if (id === "relations") return (values.sustenance_plazas ?? []).some((p) => p.payment_key?.trim()) ? "done" : "pending";
    return requiredInSection.every((f) => String(values[f] ?? "").trim() !== "") ? "done" : "pending";
  };

  // formState.errors keeps its identity between renders, so build this list on every render.
  const errorList = (() => {
    const list: { key: string; label: string; target: string }[] = [];
    for (const section of WORKER_FORM_SECTIONS) {
      for (const field of section.fields) {
        const error = errors[field];
        if (!error) continue;
        if (field === "sustenance_plazas" && Array.isArray(error)) {
          error.forEach((row, i) => row && list.push({ key: `plaza-${i}`, label: `Plaza ${i + 1}`, target: `${formId}-plaza-${i}-key` }));
        } else if (field === "date_of_admissions" && Array.isArray(error)) {
          error.forEach((row, i) => row && list.push({ key: `adm-${i}`, label: `Fecha de admisión ${i + 1}`, target: `${formId}-adm-${i}-date` }));
        } else {
          list.push({ key: field, label: FIELD_LABELS[field] ?? field, target: field === "type_worker" ? `${formId}-type-0` : field === "profile_picture_file" ? `${formId}-avatar` : field });
        }
      }
    }
    return list;
  })();

  function focusTarget(target: string) {
    const element = document.getElementById(target);
    element?.scrollIntoView({ block: "center" });
    element?.focus({ preventScroll: true });
  }

  function scrollToSection(id: WorkerFormSectionId) {
    const container = scrollRef.current;
    const section = document.getElementById(sectionDomId(id));
    if (!container || !section) return;
    container.scrollTo({ top: section.offsetTop - 8 });
    setActiveSection(id);
    section.querySelector<HTMLElement>("h3")?.focus({ preventScroll: true });
  }

  useEffect(() => {
    const container = scrollRef.current;
    if (!container) return;
    function onScroll() {
      if (!container) return;
      let current: WorkerFormSectionId = WORKER_FORM_SECTIONS[0].id;
      for (const section of WORKER_FORM_SECTIONS) {
        const el = document.getElementById(sectionDomId(section.id));
        if (el && el.offsetTop - 80 <= container.scrollTop) current = section.id;
      }
      if (container.scrollTop + container.clientHeight >= container.scrollHeight - 4) current = WORKER_FORM_SECTIONS[WORKER_FORM_SECTIONS.length - 1].id;
      setActiveSection(current);
    }
    container.addEventListener("scroll", onScroll, { passive: true });
    return () => container.removeEventListener("scroll", onScroll);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function handleInvalid(invalid: FieldErrors<WorkerFormValues>) {
    setSubmitAttempted(true);
    if (!Object.keys(invalid).length) return;
    requestAnimationFrame(() => {
      const first = scrollRef.current?.querySelector<HTMLElement>("[aria-invalid='true']");
      if (first) {
        first.scrollIntoView({ block: "center" });
        first.focus({ preventScroll: true });
      } else {
        scrollRef.current?.scrollTo({ top: 0 });
      }
    });
  }

  // Unsaved changes guard ---------------------------------------------
  const setCloseGuard = useContext(ModalCloseGuardContext);
  const guardState = useRef({ isDirty, isWorking, confirmDiscard });
  guardState.current = { isDirty, isWorking, confirmDiscard };
  const requestClose = useCallback(() => {
    const state = guardState.current;
    if (state.isWorking) return false;
    if (state.confirmDiscard) { setConfirmDiscard(false); return false; }
    if (!state.isDirty) return true;
    setConfirmDiscard(true);
    return false;
  }, []);
  useEffect(() => {
    if (!setCloseGuard) return;
    setCloseGuard(requestClose);
    return () => setCloseGuard(null);
  }, [setCloseGuard, requestClose]);
  useEffect(() => { if (confirmDiscard) keepEditingRef.current?.focus(); }, [confirmDiscard]);
  function handleCancel() {
    if (requestClose()) onCloseModal?.();
  }

  // Submit -------------------------------------------------------------
  function onSubmit(data: WorkerFormValues) {
    setSubmitAttempted(false);
    if (editId) {
      const selectedProfilePicture = data.profile_picture_file?.[0];
      const removeCurrentProfilePicture = Boolean(data.remove_profile_picture);
      const { sustenancePlazas, dateOfAdmissions } = selectChangedWorkerRelations(dirtyFields, data);
      delete data.date_of_admissions;
      delete data.schedule_assignments;
      delete data.schedule_teachers;
      delete data.sustenance_plazas;
      delete data.profile_picture_file;
      delete data.remove_profile_picture;

      editWorker(
        {
          newWorker: { ...data },
          id: editId,
          options: {
            profilePictureFile: selectedProfilePicture ?? null,
            removeCurrentProfilePicture: Boolean(selectedProfilePicture || removeCurrentProfilePicture),
            currentProfilePicture: workerToEdit.profile_picture ?? null,
            sustenancePlazas,
            dateOfAdmissions,
          },
        },
        { onSuccess: () => { reset(); onCloseModal?.(); } }
      );
      return;
    }

    const selectedProfilePicture = data.profile_picture_file?.[0];
    const dateOfAdmissions = (data.date_of_admissions ?? []).filter((d) => d.type || d.date_of_admission);
    delete data.date_of_admissions;
    delete data.schedule_assignments;
    delete data.schedule_teachers;
    const sustenancePlazas = data.sustenance_plazas ?? [];
    delete data.sustenance_plazas;
    delete data.profile_picture_file;
    delete data.remove_profile_picture;

    createWorker(
      {
        newWorker: { ...data },
        options: { profilePictureFile: selectedProfilePicture ?? null, removeCurrentProfilePicture: false, currentProfilePicture: null, sustenancePlazas, dateOfAdmissions },
      },
      { onSuccess: () => { reset(); onCloseModal?.(); } }
    );
  }
  const submit = handleSubmit(onSubmit, handleInvalid);
  function handleKeyDown(event: KeyboardEvent<HTMLFormElement>) {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "s") {
      event.preventDefault();
      if (!isWorking) void submit();
    }
  }

  // Row validation re-runs when any input of the row changes after a submit.
  const revalidate = (path: `sustenance_plazas.${number}.payment_key` | `date_of_admissions.${number}.date_of_admission`) => () => {
    if (isSubmitted) void trigger(path);
  };

  const name = values.name?.trim() ?? "";
  const initials = workerInitials(name);
  const typeLabel = values.type_worker ? WORKER_TYPE_LABELS[values.type_worker] ?? values.type_worker : "";
  const isActive = Number(values.status) === 1;
  const plazaCount = (values.sustenance_plazas ?? []).filter((p) => p.payment_key?.trim()).length;
  const fieldError = (field: keyof WorkerFormValues) => {
    const message = errors[field]?.message;
    return typeof message === "string" ? message : undefined;
  };
  const avatarContent = visiblePictureUrl ? <img src={visiblePictureUrl} alt="" /> : initials || <HiOutlineArrowUpTray aria-hidden="true" />;

  return (
    <WorkerForm onSubmit={submit} onKeyDown={handleKeyDown} noValidate aria-busy={isWorking}>
      <TopBar>
        <div className="crumbs"><span className="section">Personal / </span><strong>{isEditSession ? "Editar trabajador" : "Nuevo trabajador"}</strong></div>
        <div className="spacer" />
        <SaveState $dirty={isDirty} aria-live="polite">
          <span className="label">{isDirty ? (dirtyCount === 1 ? "1 cambio sin guardar" : `${dirtyCount} cambios sin guardar`) : "Sin cambios"}</span>
        </SaveState>
      </TopBar>

      <Workspace>
        <Rail aria-label="Ficha del trabajador">
          <IdCard>
            <Avatar id={`${formId}-avatar`} type="button" $dragging={dragging} onClick={openFilePicker} disabled={isWorking}
              aria-label={visiblePictureUrl ? "Cambiar foto de perfil" : "Subir foto de perfil"} aria-invalid={Boolean(errors.profile_picture_file)} {...dropHandlers}>
              {avatarContent}
              <span className="overlay" aria-hidden="true">{visiblePictureUrl ? "CAMBIAR FOTO" : "SUBIR FOTO"}</span>
            </Avatar>
            <span className="hint">Arrastra una imagen o haz clic · máx. 5 MB</span>
            {errors.profile_picture_file?.message && <span className="photo-error" role="alert">{errors.profile_picture_file.message}</span>}
            <div className="photo-actions">
              {visiblePictureUrl && <LinkButton type="button" onClick={handleRemovePicture} disabled={isWorking}>Quitar foto</LinkButton>}
              {removeCurrentProfilePicture && workerToEdit.profile_picture && <LinkButton type="button" onClick={handleRestorePicture} disabled={isWorking}>Restaurar foto</LinkButton>}
            </div>
            <div className="name" data-empty={!name}>{name || "Nombre del trabajador"}</div>
            <div className="rfc">{values.RFC?.toString().toUpperCase() || "RFC pendiente"}</div>
            <Chips>
              <Chip $tone={typeLabel ? "brand" : "off"}>{typeLabel || "Sin tipo"}</Chip>
              <Chip $tone={isActive ? "ok" : "off"}>{isActive ? "Activo" : "Inactivo"}</Chip>
              <Chip $tone="gold">{plazaCount === 1 ? "1 plaza" : `${plazaCount} plazas`}</Chip>
            </Chips>
          </IdCard>
          <Progress $value={(requiredDone / REQUIRED_FIELDS.length) * 100}>
            <div className="row"><span>Obligatorios completos</span><span>{requiredDone} de {REQUIRED_FIELDS.length}</span></div>
            <div className="bar"><span /></div>
          </Progress>
          <SectionIndex aria-label="Secciones del formulario">
            {WORKER_FORM_SECTIONS.map((section) => {
              const state = sectionState(section.id);
              const count = submitAttempted ? sectionErrorCount(section.id) : 0;
              return (
                <IndexLink key={section.id} href={`#${sectionDomId(section.id)}`} $current={activeSection === section.id} $state={state}
                  aria-current={activeSection === section.id ? "location" : undefined}
                  onClick={(event) => { event.preventDefault(); scrollToSection(section.id); }}>
                  <span className="dot" aria-hidden="true"><HiCheck /></span>
                  <span>{section.label}{state === "done" && <span className="sr-only"> (completa)</span>}</span>
                  <span className="count">{count > 0 ? <><span aria-hidden="true">{count}</span><span className="sr-only">{count} con errores</span></> : null}</span>
                </IndexLink>
              );
            })}
          </SectionIndex>
        </Rail>

        <MobileHeader>
          <div className="identity">
            <Avatar type="button" $size="sm" onClick={openFilePicker} disabled={isWorking} aria-label={visiblePictureUrl ? "Cambiar foto de perfil" : "Subir foto de perfil"} {...dropHandlers}>
              {avatarContent}
            </Avatar>
            <div className="text"><strong>{name || (isEditSession ? "Sin nombre" : "Nuevo trabajador")}</strong><span>{values.RFC?.toString().toUpperCase() || "RFC pendiente"}</span></div>
          </div>
          <MobileChips aria-label="Secciones del formulario">
            {WORKER_FORM_SECTIONS.map((section) => (
              <MobileChip key={section.id} href={`#${sectionDomId(section.id)}`} $current={activeSection === section.id} $state={sectionState(section.id)}
                aria-current={activeSection === section.id ? "location" : undefined}
                onClick={(event) => { event.preventDefault(); scrollToSection(section.id); }}>
                {SECTION_COPY[section.id].short}
              </MobileChip>
            ))}
          </MobileChips>
          {errors.profile_picture_file?.message && <span style={{ color: "var(--color-red-700)", fontSize: "1.2rem" }} role="alert">{errors.profile_picture_file.message}</span>}
        </MobileHeader>

        <ScrollArea ref={scrollRef}>
          {submitAttempted && errorList.length > 0 && (
            <ErrorSummary role="alert">
              <strong>{errorList.length === 1 ? "Falta corregir 1 dato antes de guardar" : `Faltan corregir ${errorList.length} datos antes de guardar`}</strong>
              <ul>{errorList.map((item) => <li key={item.key}><button type="button" onClick={() => focusTarget(item.target)}>{item.label}</button></li>)}</ul>
            </ErrorSummary>
          )}

          <Block id={sectionDomId("identity")} aria-labelledby={`${sectionDomId("identity")}-h`}>
            <div className="head"><h3 id={`${sectionDomId("identity")}-h`} tabIndex={-1}>Datos personales</h3><p>{SECTION_COPY.identity.description}</p></div>
            <FieldGrid>
              <Field label="Nombre completo" required span={4} error={fieldError("name")} help="Nombre(s) y apellidos.">
                <input id="name" type="text" autoComplete="name" disabled={isWorking} {...register("name", { required: REQUIRED_MESSAGE })} />
              </Field>
              <Field label="RFC" required span={2} error={fieldError("RFC")} warning={rfcWarning(values.RFC)} help="13 caracteres con homoclave.">
                <input id="RFC" type="text" className="mono upper" autoComplete="off" maxLength={13} disabled={isWorking}
                  {...register("RFC", { required: REQUIRED_MESSAGE, setValueAs: (v) => (typeof v === "string" ? v.trim().toUpperCase() : v) })} />
              </Field>
            </FieldGrid>
          </Block>

          <Block id={sectionDomId("contact")} aria-labelledby={`${sectionDomId("contact")}-h`}>
            <div className="head"><h3 id={`${sectionDomId("contact")}-h`} tabIndex={-1}>Contacto y domicilio</h3><p>{SECTION_COPY.contact.description}</p></div>
            <FieldGrid>
              <Field label="Teléfono" optional="recomendado" span={3} warning={phoneWarning(values.phone)} help="10 dígitos.">
                <input id="phone" type="tel" inputMode="tel" autoComplete="tel" disabled={isWorking} {...register("phone")} />
              </Field>
              <Field label="Correo electrónico" optional="opcional" span={3} warning={emailWarning(values.email)}>
                <input id="email" type="email" inputMode="email" autoComplete="email" disabled={isWorking} {...register("email")} />
              </Field>
              <Field label="Calle y número" required span={4} error={fieldError("street")}>
                <input id="street" type="text" autoComplete="address-line1" disabled={isWorking} {...register("street", { required: REQUIRED_MESSAGE })} />
              </Field>
              <Field label="Código postal" required span={2} error={fieldError("post_code")} warning={postCodeWarning(values.post_code)}>
                <input id="post_code" type="text" inputMode="numeric" autoComplete="postal-code" maxLength={5} disabled={isWorking} {...register("post_code", { required: REQUIRED_MESSAGE })} />
              </Field>
              <Field label="Colonia" required span={2} error={fieldError("neighborhood")}>
                <input id="neighborhood" type="text" disabled={isWorking} {...register("neighborhood", { required: REQUIRED_MESSAGE })} />
              </Field>
              <Field label="Ciudad" required span={2} error={fieldError("city")}>
                <input id="city" type="text" autoComplete="address-level2" disabled={isWorking} {...register("city", { required: REQUIRED_MESSAGE })} />
              </Field>
              <Field label="Estado" required span={2} error={fieldError("state")}>
                <input id="state" type="text" autoComplete="address-level1" disabled={isWorking} {...register("state", { required: REQUIRED_MESSAGE })} />
              </Field>
            </FieldGrid>
          </Block>

          <Block id={sectionDomId("employment")} aria-labelledby={`${sectionDomId("employment")}-h`}>
            <div className="head"><h3 id={`${sectionDomId("employment")}-h`} tabIndex={-1}>Información laboral</h3><p>{SECTION_COPY.employment.description}</p></div>
            <FieldGrid>
              <FieldSet $span={6} $tone={errors.type_worker ? "error" : undefined}>
                <legend>Tipo de trabajador<span className="req" aria-hidden="true">*</span></legend>
                <ChoiceCards>
                  {WORKER_TYPES.map((type, index) => (
                    <Choice key={type.value}>
                      <input type="radio" id={`${formId}-type-${index}`} value={type.value} disabled={isWorking} aria-invalid={Boolean(errors.type_worker)}
                        {...register("type_worker", { required: "Elige el tipo de trabajador." })} />
                      <strong>{type.label}</strong><span>{type.description}</span>
                    </Choice>
                  ))}
                </ChoiceCards>
                {errors.type_worker?.message && <span className="help" data-tone="error" role="alert">{errors.type_worker.message}</span>}
              </FieldSet>
              <Field label="Especialidad" required span={4} error={fieldError("specialty")}>
                <input id="specialty" type="text" disabled={isWorking} {...register("specialty", { required: REQUIRED_MESSAGE })} />
              </Field>
              <FieldSet $span={2}>
                <legend>Estatus</legend>
                <Switch>
                  <input type="checkbox" role="switch" id={`${formId}-status`} checked={isActive} disabled={isWorking}
                    onChange={(event) => setValue("status", event.target.checked ? 1 : 0, { shouldDirty: true })} />
                  <span className="text"><strong>{isActive ? "Activo" : "Inactivo"}</strong><span>{isActive ? "Labora actualmente" : "No labora actualmente"}</span></span>
                </Switch>
              </FieldSet>
              <Field label="Función que desempeña" optional="opcional" span={3}>
                <textarea id="function_performed" disabled={isWorking} {...register("function_performed")} />
              </Field>
              <Field label="Observaciones" optional="opcional" span={3}>
                <textarea id="observations" disabled={isWorking} placeholder="Notas internas del expediente" {...register("observations")} />
              </Field>
            </FieldGrid>
          </Block>

          <Block id={sectionDomId("relations")} aria-labelledby={`${sectionDomId("relations")}-h`}>
            <div className="head"><h3 id={`${sectionDomId("relations")}-h`} tabIndex={-1}>Plazas y antigüedad</h3><p>{SECTION_COPY.relations.description}</p></div>

            <RowList aria-labelledby={`${formId}-plazas-h`}>
              <h4 className="sub" id={`${formId}-plazas-h`}>Plazas</h4>
              {plazaFields.map((field, index) => {
                const rowError = errors.sustenance_plazas?.[index]?.payment_key?.message;
                const keyPath = `sustenance_plazas.${index}.payment_key` as const;
                return (
                  <RowCard key={field.id} $error={Boolean(rowError)}>
                    <legend>Plaza {index + 1}</legend>
                    <div className="row-head">
                      <span className="row-title">PLAZA {index + 1}</span>
                      <Pills role="radiogroup" aria-label={`Sostenimiento de la plaza ${index + 1}`}>
                        {["Estatal", "Federal"].map((option) => (
                          <label key={option}>
                            <input type="radio" value={option} disabled={isWorking} {...register(`sustenance_plazas.${index}.sustenance`, { onChange: revalidate(keyPath) })} />
                            <span>{option}</span>
                          </label>
                        ))}
                      </Pills>
                      <IconButton type="button" onClick={() => remove(index)} disabled={isWorking || plazaFields.length === 1} aria-label={`Eliminar plaza ${index + 1}`}><HiOutlineTrash /></IconButton>
                    </div>
                    <div className="row-fields">
                      <label>Clave de pago
                        <input id={`${formId}-plaza-${index}-key`} type="text" autoComplete="off" disabled={isWorking} aria-invalid={Boolean(rowError)}
                          {...register(keyPath, { validate: () => plazaRowError(getValues("sustenance_plazas"), index) ?? true })} />
                      </label>
                      <label>Plaza
                        <input type="text" autoComplete="off" disabled={isWorking} {...register(`sustenance_plazas.${index}.plaza`, { onChange: revalidate(keyPath) })} />
                      </label>
                    </div>
                    {rowError && <span className="row-error" role="alert">{rowError}</span>}
                  </RowCard>
                );
              })}
              <AddRowButton type="button" onClick={() => append({ sustenance: "", payment_key: "", plaza: "" })} disabled={isWorking}><HiOutlinePlus />Agregar plaza</AddRowButton>
            </RowList>

            <RowList aria-labelledby={`${formId}-adm-h`}>
              <h4 className="sub" id={`${formId}-adm-h`}>Fechas de admisión <span>(antigüedad calculada a hoy)</span></h4>
              {dateFields.map((field, index) => {
                const rowError = errors.date_of_admissions?.[index]?.date_of_admission?.message;
                const datePath = `date_of_admissions.${index}.date_of_admission` as const;
                const date = values.date_of_admissions?.[index]?.date_of_admission ?? "";
                const seniority = seniorityLabel(date);
                return (
                  <RowCard key={field.id} $error={Boolean(rowError)}>
                    <legend>Fecha de admisión {index + 1}</legend>
                    <AdmissionLine>
                      <Pills role="radiogroup" aria-label={`Tipo de la fecha de admisión ${index + 1}`}>
                        {ADMISSION_TYPES.map((option) => (
                          <label key={option}>
                            <input type="radio" value={option} disabled={isWorking} {...register(`date_of_admissions.${index}.type`, { onChange: revalidate(datePath) })} />
                            <span>{option}</span>
                          </label>
                        ))}
                      </Pills>
                      <input id={`${formId}-adm-${index}-date`} type="date" disabled={isWorking} aria-label={`Fecha de admisión ${index + 1}`} aria-invalid={Boolean(rowError)}
                        {...register(datePath, { validate: () => admissionRowError(getValues("date_of_admissions"), index) ?? true })} />
                      <Seniority $empty={!seniority} title="Antigüedad a la fecha">{seniority || "Sin fecha"}</Seniority>
                      <IconButton type="button" onClick={() => removeDate(index)} disabled={isWorking || dateFields.length === 1} aria-label={`Eliminar fecha de admisión ${index + 1}`}><HiOutlineTrash /></IconButton>
                    </AdmissionLine>
                    {rowError && <span className="row-error" role="alert">{rowError}</span>}
                  </RowCard>
                );
              })}
              <AddRowButton type="button" onClick={() => appendDate({ type: "", date_of_admission: "" })} disabled={isWorking}><HiOutlinePlus />Agregar fecha de admisión</AddRowButton>
            </RowList>
          </Block>
        </ScrollArea>
      </Workspace>

      <Footer>
        <span className="shortcut"><kbd>Ctrl</kbd> + <kbd>S</kbd> para guardar</span>
        <div className="spacer" />
        <Button className="cancel" variation="secondary" type="button" onClick={handleCancel} disabled={isWorking}>Cancelar</Button>
        <Button type="submit" disabled={isWorking}>{isWorking ? "Guardando…" : isEditSession ? "Guardar cambios" : "Crear trabajador"}</Button>
      </Footer>

      <HiddenInput type="file" id="profile_picture_file" accept="image/*" disabled={isWorking} {...profilePictureField}
        ref={(element) => { profilePictureField.ref(element); fileInputRef.current = element; }} />
      <HiddenInput type="checkbox" id="remove_profile_picture" {...removeProfilePictureField} />

      {confirmDiscard && (
        <DiscardOverlay>
          <div role="alertdialog" aria-modal="true" aria-labelledby={`${formId}-discard-t`} aria-describedby={`${formId}-discard-d`}>
            <h4 id={`${formId}-discard-t`}>¿Descartar cambios?</h4>
            <p id={`${formId}-discard-d`}>Tienes cambios sin guardar en este expediente. Si cierras, se perderán.</p>
            <div className="actions">
              <Button ref={keepEditingRef} type="button" variation="secondary" onClick={() => setConfirmDiscard(false)}>Seguir editando</Button>
              <Button type="button" variation="danger" onClick={() => { setConfirmDiscard(false); reset(); onCloseModal?.(); }}>Descartar cambios</Button>
            </div>
          </div>
        </DiscardOverlay>
      )}
    </WorkerForm>
  );
}

export default CreateEditWorkerForm;
