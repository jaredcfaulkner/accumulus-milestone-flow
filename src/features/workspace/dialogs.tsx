import { useState } from "react";
import { Button } from "../../components/Button";
import { Dialog } from "../../components/Dialog";
import { Avatar, Chip } from "../../components/Display";
import { Checkbox, FileDropzone, Select, Switch, TextField } from "../../components/Fields";
import { CheckFilled, CloseFilled } from "../../icons/icons";
import {
  authorityById,
  contentNameFromFile,
  DESCRIPTION_LIMIT,
  documentErrors,
  formatDate,
  formatSize,
  invitationStatus,
  milestoneErrors,
  projectErrors,
} from "./model";
import { authorities, documentSubtypes, eventTypes, languages, people, products, projectTypes } from "./sampleData";
import type { DocumentForm, Invitation, Milestone, MilestoneForm, ProjectDocument, ProjectForm, Recipient } from "./types";

type Base = { open: boolean; onClose: () => void };

/* ---------- Create New Project (Modal/Modal · Style=Create New Project) ---------- */

const emptyProject: ProjectForm = { type: "", subType: "", description: "", eventType: "", eventSubType: "", product: "", manager: "", team: "" };

export function CreateProjectDialog({ open, onClose, onCreate }: Base & { onCreate: (form: ProjectForm) => void }) {
  const [f, setF] = useState(emptyProject);
  const set = <K extends keyof ProjectForm>(key: K) => (value: ProjectForm[K]) => setF((prev) => ({ ...prev, [key]: value }));
  const close = () => {
    setF(emptyProject);
    onClose();
  };
  const valid = projectErrors(f).length === 0;

  return (
    <Dialog
      open={open}
      onClose={close}
      title="Create New Project"
      actions={
        <>
          <Button onClick={close}>Cancel</Button>
          <Button
            variant="contained"
            disabled={!valid}
            onClick={() => {
              onCreate(f);
              setF(emptyProject);
            }}
          >
            Create
          </Button>
        </>
      }
    >
      <Select label="Project Type" required value={f.type} options={Object.keys(projectTypes)} onChange={(v) => setF({ ...f, type: v, subType: "" })} />
      <Select label="Project Sub Type" required value={f.subType} options={projectTypes[f.type] ?? []} helperText={f.type ? undefined : "Choose a Project Type first."} onChange={set("subType")} />
      <TextField label="Project Description" multiline maxLength={DESCRIPTION_LIMIT} helperText="This description can be updated later." value={f.description} onChange={set("description")} />
      <Select label="Event Type" required value={f.eventType} options={Object.keys(eventTypes)} onChange={(v) => setF({ ...f, eventType: v, eventSubType: "" })} />
      <Select label="Event Sub Type" required value={f.eventSubType} options={eventTypes[f.eventType] ?? []} helperText={f.eventType ? undefined : "Choose an Event Type first."} onChange={set("eventSubType")} />
      <Select label="Product Name" required value={f.product} options={products} onChange={set("product")} />
      <Select label="Project Manager" required value={f.manager} options={people} onChange={set("manager")} />
      <Select label="Project Team Members (Optional)" value={f.team} options={people.filter((p) => p !== f.manager)} onChange={set("team")} />
    </Dialog>
  );
}

/* ---------- Import Document (Modal/Modal · Style=Import Document) ---------- */

const emptyDocument: DocumentForm = { file: null, subtype: "", language: "", contentName: "", author: "", submissionDate: "", litigationHold: false };

export function ImportDocumentDialog({ open, onClose, onImport }: Base & { onImport: (form: DocumentForm) => void }) {
  const [f, setF] = useState(emptyDocument);
  const close = () => {
    setF(emptyDocument);
    onClose();
  };
  const valid = documentErrors(f).length === 0;

  return (
    <Dialog
      open={open}
      onClose={close}
      title="Import Document"
      actions={
        <>
          <Button onClick={close}>Cancel</Button>
          <Button
            variant="contained"
            disabled={!valid}
            onClick={() => {
              onImport(f);
              setF(emptyDocument);
            }}
          >
            Import
          </Button>
        </>
      }
    >
      <FileDropzone
        file={f.file}
        onFile={(file) =>
          setF((prev) => ({
            ...prev,
            file: file ? { name: file.name, size: file.size } : null,
            // Prefill Content Name from the file, but never overwrite what the user typed.
            contentName: file && !prev.contentName ? contentNameFromFile(file.name) : prev.contentName,
          }))
        }
      />
      {f.file && <p className="ac-meta">{formatSize(f.file.size)}</p>}
      <div className="ac-row">
        <Select label="Subtype" required value={f.subtype} options={documentSubtypes} onChange={(v) => setF({ ...f, subtype: v })} />
        <Select label="Language" required value={f.language} options={languages} onChange={(v) => setF({ ...f, language: v })} />
      </div>
      <TextField label="Content Name" required value={f.contentName} onChange={(v) => setF({ ...f, contentName: v })} />
      <div className="ac-row">
        <Select label="Author (optional)" value={f.author} options={people} onChange={(v) => setF({ ...f, author: v })} />
        <TextField label="Submission Date (optional)" type="date" value={f.submissionDate} onChange={(v) => setF({ ...f, submissionDate: v })} />
      </div>
      <Switch label="Litigation Hold" checked={f.litigationHold} onChange={(v) => setF({ ...f, litigationHold: v })} />
    </Dialog>
  );
}

/* ---------- Create Milestone (Modal/Modal · Style=Create Milestone v3) ---------- */

const emptyMilestone: MilestoneForm = { name: "", date: "", documentIds: [], authorityIds: [] };
const toggle = (list: string[], id: string) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);

export function CreateMilestoneDialog({
  open,
  onClose,
  onCreate,
  documents,
}: Base & { onCreate: (form: MilestoneForm) => void; documents: ProjectDocument[] }) {
  const [f, setF] = useState(emptyMilestone);
  const [showDocs, setShowDocs] = useState(false);
  const close = () => {
    setF(emptyMilestone);
    setShowDocs(false);
    onClose();
  };
  const valid = milestoneErrors(f).length === 0;

  return (
    <Dialog
      open={open}
      onClose={close}
      title="Create Milestone"
      actions={
        <>
          <Button onClick={close}>Cancel</Button>
          <Button
            variant="contained"
            disabled={!valid}
            onClick={() => {
              onCreate(f);
              setF(emptyMilestone);
              setShowDocs(false);
            }}
          >
            Save Milestone
          </Button>
        </>
      }
    >
      <div className="ac-row">
        <TextField label="Milestone Name" required value={f.name} onChange={(v) => setF({ ...f, name: v })} />
        <TextField label="Meeting Date" type="date" required value={f.date} onChange={(v) => setF({ ...f, date: v })} />
      </div>

      <section className="ac-section">
        <h3 className="ac-section__title">Attachments{f.documentIds.length > 0 && ` (${f.documentIds.length})`}</h3>
        <p className="ac-section__note">Add project documents from your organization to be associated with this milestone. This will enable all meeting participants to see them.</p>
        {documents.length === 0 ? (
          <p className="ac-meta">No project documents yet. Import a document to attach it here.</p>
        ) : showDocs ? (
          <div className="ac-checklist">
            {documents.map((d) => (
              <Checkbox key={d.id} label={d.contentName} detail={`${d.subtype} · ${d.language}`} checked={f.documentIds.includes(d.id)} onChange={() => setF({ ...f, documentIds: toggle(f.documentIds, d.id) })} />
            ))}
          </div>
        ) : (
          <button type="button" className="ac-link" onClick={() => setShowDocs(true)}>
            Add Project Documents
          </button>
        )}
      </section>

      <section className="ac-section ac-section--ruled">
        <h3 className="ac-section__title">Invited Health Authorities ({f.authorityIds.length})</h3>
        <p className="ac-section__note">Invite health authorities to participate in this milestone meeting.</p>
        <div className="ac-checklist">
          {authorities.map((a) => (
            <Checkbox key={a.id} label={a.name.split(" - ")[1]} detail={a.name.split(" - ")[0]} checked={f.authorityIds.includes(a.id)} onChange={() => setF({ ...f, authorityIds: toggle(f.authorityIds, a.id) })} />
          ))}
        </div>
      </section>
    </Dialog>
  );
}

/* ---------- View Invitation (Dialog · 750px) ---------- */

function Flag({ colors }: { colors: [string, string, string] }) {
  return (
    <span className="ac-flag" aria-hidden="true" style={{ background: `linear-gradient(180deg, ${colors[0]} 0 33%, ${colors[1]} 33% 66%, ${colors[2]} 66%)` }} />
  );
}

const GREY = "rgba(0,0,0,0.54)";
const ORANGE = "#ED6C02";
const GREEN = "#2E7D32";

/** Sent → Pending → Accepted/Declined timeline for one invitee. */
function Timeline({ r }: { r: Recipient }) {
  const reachedPending = r.pendingAt !== undefined;
  const responded = r.status === "accepted" || r.status === "declined";
  const date = formatDate(r.sentAt);
  return (
    <div className="ac-timeline" aria-label={`Invitation ${r.status}`}>
      <div className="ac-timeline__track">
        <span title={`Sent ${date}`}>{r.status === "failed" ? <CloseFilled /> : <CheckFilled color={GREY} />}</span>
        {r.status !== "failed" && <i className={`ac-timeline__line ${reachedPending ? "" : "is-fading"}`} />}
        {reachedPending && <CheckFilled color={ORANGE} />}
        {reachedPending && <i className={`ac-timeline__line ${responded ? "is-green" : "is-hidden"}`} />}
        {r.status === "accepted" && <CheckFilled color={GREEN} />}
        {r.status === "declined" && <CloseFilled />}
      </div>
      <div className="ac-timeline__dates">
        {/* Three fixed slots so each date sits under its step, even when later steps aren't reached. */}
        <span>{r.status === "failed" ? "Not delivered" : date}</span>
        <span>{reachedPending ? date : ""}</span>
        <span>{responded ? date : ""}</span>
      </div>
    </div>
  );
}

const chipTone = { Accepted: "success", Pending: "warning", Sent: "info", Declined: "error", "Not delivered": "error" } as const;

export function ViewInvitationDialog({ open, onClose, milestone, invitation }: Base & { milestone: Milestone | null; invitation: Invitation | null }) {
  const authority = invitation ? authorityById(invitation.authorityId) : undefined;
  const status = invitation ? invitationStatus(invitation) : "Sent";
  return (
    <Dialog
      open={open && !!invitation}
      onClose={onClose}
      size="lg"
      title={`View Invitation${milestone ? ` · ${milestone.name}` : ""}`}
      actions={
        <Button variant="contained" onClick={onClose}>
          Close
        </Button>
      }
    >
      {authority && invitation && (
        <>
          <div className="ac-org">
            <Flag colors={authority.colors} />
            <span className="ac-org__name" title={authority.name}>
              {authority.name}
            </span>
            <Chip tone={chipTone[status]}>{status}</Chip>
          </div>
          <table className="ac-invites">
            <thead>
              <tr>
                <th>Email</th>
                <th>
                  <span className="ac-invites__steps">
                    <span>Sent</span>
                    <span>Pending</span>
                    <span>Accepted</span>
                  </span>
                </th>
              </tr>
            </thead>
            <tbody>
              {invitation.recipients.map((r) => (
                <tr key={r.email}>
                  <td>
                    <span className="ac-invites__email">
                      <Avatar name={r.email} />
                      {r.email}
                    </span>
                  </td>
                  <td>
                    <Timeline r={r} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
    </Dialog>
  );
}
