/*
 * Rules and data shaping for the workspace flow, kept out of the components so they can be tested.
 */
import { authorities } from "./sampleData";
import type {
  DocumentForm,
  HealthAuthority,
  Invitation,
  MilestoneForm,
  ProjectForm,
  Recipient,
  RecipientStatus,
} from "./types";

export const DESCRIPTION_LIMIT = 400;

/* ---------- Validation: the primary button stays disabled until these are empty ---------- */

export function projectErrors(f: ProjectForm): string[] {
  const missing = (
    [
      ["type", "Project Type"],
      ["subType", "Project Sub Type"],
      ["eventType", "Event Type"],
      ["eventSubType", "Event Sub Type"],
      ["product", "Product Name"],
      ["manager", "Project Manager"],
    ] as const
  )
    .filter(([key]) => !f[key])
    .map(([, label]) => `${label} is required.`);
  if (f.description.length > DESCRIPTION_LIMIT) missing.push(`Description must be ${DESCRIPTION_LIMIT} characters or fewer.`);
  return missing;
}

export function documentErrors(f: DocumentForm): string[] {
  const errors: string[] = [];
  if (!f.file) errors.push("Select a file to import.");
  if (!f.subtype) errors.push("Subtype is required.");
  if (!f.language) errors.push("Language is required.");
  if (!f.contentName.trim()) errors.push("Content Name is required.");
  return errors;
}

export function milestoneErrors(f: MilestoneForm): string[] {
  const errors: string[] = [];
  if (!f.name.trim()) errors.push("Milestone name is required.");
  if (!f.date) errors.push("Meeting date is required.");
  if (f.authorityIds.length === 0) errors.push("Invite at least one health authority.");
  return errors;
}

/* ---------- Helpers ---------- */

/** "Clinical_Study_Report-v2.pdf" -> "Clinical Study Report v2", used to prefill Content Name. */
export function contentNameFromFile(fileName: string): string {
  return fileName
    .replace(/\.[^.]+$/, "")
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function formatDate(iso: string): string {
  const d = new Date(`${iso}T12:00:00`);
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

/* ---------- Invitations ---------- */

const CYCLE: RecipientStatus[] = ["failed", "accepted", "accepted", "sent", "declined", "pending"];

/**
 * Simulates how invitees have responded. The demo has no back end, so each
 * status is picked from the invitee's position in the list; the same input
 * always gives the same result.
 */
export function buildInvitation(authority: HealthAuthority, sentOn: string): Invitation {
  const recipients: Recipient[] = authority.contacts.map((email, i) => {
    const status = CYCLE[i % CYCLE.length];
    const r: Recipient = { email, status, sentAt: sentOn };
    if (status === "pending" || status === "accepted" || status === "declined") r.pendingAt = sentOn;
    if (status === "accepted" || status === "declined") r.respondedAt = sentOn;
    return r;
  });
  return { authorityId: authority.id, recipients };
}

/** The chip shown beside each authority: accepted once anyone accepts, otherwise the furthest status reached. */
export function invitationStatus(inv: Invitation): "Accepted" | "Pending" | "Sent" | "Declined" | "Not delivered" {
  const s = inv.recipients.map((r) => r.status);
  if (s.includes("accepted")) return "Accepted";
  if (s.includes("pending")) return "Pending";
  if (s.includes("sent")) return "Sent";
  if (s.includes("declined")) return "Declined";
  return "Not delivered";
}

export const authorityById = (id: string) => authorities.find((a) => a.id === id);
