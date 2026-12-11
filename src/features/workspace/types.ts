export type ProjectForm = {
  type: string;
  subType: string;
  description: string;
  eventType: string;
  eventSubType: string;
  product: string;
  manager: string;
  team: string;
};

export type DocumentForm = {
  file: { name: string; size: number } | null;
  subtype: string;
  language: string;
  contentName: string;
  author: string;
  submissionDate: string;
  litigationHold: boolean;
};

export type ProjectDocument = Omit<DocumentForm, "file"> & { id: string; fileName: string; size: number };

export type MilestoneForm = {
  name: string;
  date: string;
  documentIds: string[];
  authorityIds: string[];
};

/** Where one invitee is in the invitation lifecycle shown in "View Invitation". */
export type RecipientStatus = "failed" | "sent" | "pending" | "accepted" | "declined";

export type Recipient = { email: string; status: RecipientStatus; sentAt: string; pendingAt?: string; respondedAt?: string };

export type Invitation = { authorityId: string; recipients: Recipient[] };

export type Milestone = Omit<MilestoneForm, "authorityIds"> & { id: string; invitations: Invitation[] };

export type Project = Omit<ProjectForm, "team"> & {
  id: string;
  team: string[];
  documents: ProjectDocument[];
  milestones: Milestone[];
};

export type HealthAuthority = { id: string; name: string; code: string; colors: [string, string, string]; contacts: string[] };
