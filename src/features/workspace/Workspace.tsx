import { useState } from "react";
import { Button } from "../../components/Button";
import { Chip } from "../../components/Display";
import { CreateMilestoneDialog, CreateProjectDialog, ImportDocumentDialog, ViewInvitationDialog } from "./dialogs";
import { authorityById, buildInvitation, formatDate, formatSize, invitationStatus } from "./model";
import type { DocumentForm, Invitation, Milestone, MilestoneForm, Project, ProjectForm } from "./types";

type Modal = { kind: "project" } | { kind: "document" } | { kind: "milestone" } | { kind: "invitation"; milestone: Milestone; invitation: Invitation } | null;

let seq = 0;
const nextId = (prefix: string) => `${prefix}-${++seq}`;
const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

const toProject = (f: ProjectForm): Project => ({ ...f, id: nextId("prj"), team: f.team ? [f.team] : [], documents: [], milestones: [] });

const sampleProject = (): Project => ({
  ...toProject({
    type: "Post-Approval Change",
    subType: "Manufacturing Site Change",
    description: "Add a second fill-finish site for Product A across reliance-pathway markets.",
    eventType: "Meeting",
    eventSubType: "Reliance Review",
    product: "Product A (placeholder)",
    manager: "Priya Shah",
    team: "Daniel Okafor",
  }),
  documents: [
    { id: nextId("doc"), fileName: "Cover_Letter.pdf", size: 182_000, contentName: "Cover Letter", subtype: "Cover Letter", language: "English", author: "Priya Shah", submissionDate: "", litigationHold: false },
    { id: nextId("doc"), fileName: "Quality_Overview_3.2.P.pdf", size: 4_400_000, contentName: "Quality Overview 3.2.P", subtype: "Quality Overview", language: "English", author: "", submissionDate: "", litigationHold: true },
  ],
});

export function Workspace() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [modal, setModal] = useState<Modal>(null);
  const [toast, setToast] = useState<string | null>(null);
  const active = projects.find((p) => p.id === activeId) ?? null;

  const notify = (message: string) => {
    setToast(message);
    window.setTimeout(() => setToast(null), 2600);
  };
  const updateActive = (fn: (p: Project) => Project) => setProjects((list) => list.map((p) => (p.id === activeId ? fn(p) : p)));

  const createProject = (f: ProjectForm) => {
    const p = toProject(f);
    setProjects((list) => [p, ...list]);
    setActiveId(p.id);
    setModal(null);
    notify("Project created.");
  };

  const importDocument = (f: DocumentForm) => {
    if (!f.file) return;
    const { file, ...rest } = f;
    updateActive((p) => ({ ...p, documents: [...p.documents, { ...rest, id: nextId("doc"), fileName: file.name, size: file.size }] }));
    setModal(null);
    notify(`“${f.contentName}” imported.`);
  };

  const createMilestone = (f: MilestoneForm) => {
    const sent = today();
    const { authorityIds, ...rest } = f;
    const invitations = authorityIds.map((id) => buildInvitation(authorityById(id)!, sent));
    updateActive((p) => ({ ...p, milestones: [...p.milestones, { ...rest, id: nextId("ms"), invitations }] }));
    setModal(null);
    notify(`Milestone saved. Invitations sent to ${authorityIds.length} health ${authorityIds.length === 1 ? "authority" : "authorities"}.`);
  };

  const loadSample = () => {
    const p = sampleProject();
    setProjects((list) => [p, ...list]);
    setActiveId(p.id);
  };

  return (
    <div className="ac-app">
      <header className="ac-appbar">
        <span className="ac-appbar__brand">Accumulus Synergy</span>
        <span className="ac-appbar__sep" aria-hidden="true" />
        <span className="ac-appbar__section">Projects</span>
      </header>

      <div className="ac-layout">
        <nav className="ac-sidebar" aria-label="Projects">
          <Button variant="contained" className="ac-sidebar__new" onClick={() => setModal({ kind: "project" })}>
            Create New Project
          </Button>
          {projects.length === 0 && <p className="ac-meta">No projects yet.</p>}
          <ul>
            {projects.map((p) => (
              <li key={p.id}>
                <button type="button" className={`ac-sidebar__item ${p.id === activeId ? "is-active" : ""}`} aria-current={p.id === activeId || undefined} onClick={() => setActiveId(p.id)}>
                  <strong>{p.subType}</strong>
                  <span>{p.product}</span>
                </button>
              </li>
            ))}
          </ul>
        </nav>

        <main className="ac-main">
          {!active ? (
            <div className="ac-empty">
              <h1>Start a regulatory project</h1>
              <p>Create a project, import its documents, then schedule a milestone meeting and invite health authorities to it.</p>
              <div className="ac-empty__actions">
                <Button variant="contained" onClick={() => setModal({ kind: "project" })}>
                  Create New Project
                </Button>
                <Button onClick={loadSample}>Load a sample project</Button>
              </div>
              <p className="ac-meta">Sample data only. Products, people and email addresses are placeholders.</p>
            </div>
          ) : (
            <>
              <section className="ac-card ac-project">
                <div>
                  <p className="ac-overline">
                    {active.type} · {active.eventType}: {active.eventSubType}
                  </p>
                  <h1 className="ac-project__title">{active.subType}</h1>
                  {active.description && <p className="ac-project__desc">{active.description}</p>}
                </div>
                <dl className="ac-project__facts">
                  <div>
                    <dt>Product</dt>
                    <dd>{active.product}</dd>
                  </div>
                  <div>
                    <dt>Project Manager</dt>
                    <dd>{active.manager}</dd>
                  </div>
                  <div>
                    <dt>Team</dt>
                    <dd>{active.team.length ? active.team.join(", ") : "—"}</dd>
                  </div>
                </dl>
              </section>

              <section className="ac-card">
                <div className="ac-card__head">
                  <h2>Documents ({active.documents.length})</h2>
                  <Button variant="outlined" onClick={() => setModal({ kind: "document" })}>
                    Import Document
                  </Button>
                </div>
                {active.documents.length === 0 ? (
                  <p className="ac-meta ac-pad">No documents yet. Import the first one to attach it to milestones.</p>
                ) : (
                  <table className="ac-table">
                    <thead>
                      <tr>
                        <th>Content Name</th>
                        <th>Subtype</th>
                        <th>Language</th>
                        <th>Size</th>
                        <th>Litigation Hold</th>
                      </tr>
                    </thead>
                    <tbody>
                      {active.documents.map((d) => (
                        <tr key={d.id}>
                          <td>
                            <strong>{d.contentName}</strong>
                            <small>{d.fileName}</small>
                          </td>
                          <td>{d.subtype}</td>
                          <td>{d.language}</td>
                          <td>{formatSize(d.size)}</td>
                          <td>{d.litigationHold ? <Chip tone="warning">On hold</Chip> : "—"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </section>

              <section className="ac-card">
                <div className="ac-card__head">
                  <h2>Milestones ({active.milestones.length})</h2>
                  <Button variant="outlined" onClick={() => setModal({ kind: "milestone" })}>
                    Create Milestone
                  </Button>
                </div>
                {active.milestones.length === 0 ? (
                  <p className="ac-meta ac-pad">No milestones yet. Create one to invite health authorities to a meeting.</p>
                ) : (
                  <ul className="ac-milestones">
                    {active.milestones.map((m) => (
                      <li key={m.id}>
                        <div className="ac-milestones__head">
                          <strong>{m.name}</strong>
                          <span>
                            {formatDate(m.date)} · {m.documentIds.length} {m.documentIds.length === 1 ? "attachment" : "attachments"}
                          </span>
                        </div>
                        <ul className="ac-milestones__invites">
                          {m.invitations.map((inv) => {
                            const a = authorityById(inv.authorityId)!;
                            const status = invitationStatus(inv);
                            return (
                              <li key={inv.authorityId}>
                                <span>{a.name.split(" - ")[1]}</span>
                                <Chip tone={status === "Accepted" ? "success" : status === "Pending" ? "warning" : status === "Sent" ? "info" : "error"}>{status}</Chip>
                                <button type="button" className="ac-link" onClick={() => setModal({ kind: "invitation", milestone: m, invitation: inv })}>
                                  View Invitation
                                </button>
                              </li>
                            );
                          })}
                        </ul>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            </>
          )}
        </main>
      </div>

      <CreateProjectDialog open={modal?.kind === "project"} onClose={() => setModal(null)} onCreate={createProject} />
      <ImportDocumentDialog open={modal?.kind === "document"} onClose={() => setModal(null)} onImport={importDocument} />
      <CreateMilestoneDialog open={modal?.kind === "milestone"} onClose={() => setModal(null)} onCreate={createMilestone} documents={active?.documents ?? []} />
      <ViewInvitationDialog
        open={modal?.kind === "invitation"}
        onClose={() => setModal(null)}
        milestone={modal?.kind === "invitation" ? modal.milestone : null}
        invitation={modal?.kind === "invitation" ? modal.invitation : null}
      />

      {toast && (
        <div className="ac-toast" role="status">
          {toast}
        </div>
      )}
    </div>
  );
}
