import type { HealthAuthority } from "./types";

/* Sample options. Product names, people and email addresses are placeholders. */

export const projectTypes: Record<string, string[]> = {
  "Marketing Authorization": ["New Drug Application", "Biologics License Application", "Generic Application"],
  "Post-Approval Change": ["Manufacturing Site Change", "Labeling Update", "Shelf-Life Extension"],
  "Clinical Trial Application": ["Initial Application", "Substantial Amendment"],
};

export const eventTypes: Record<string, string[]> = {
  Submission: ["Initial Submission", "Response to Questions", "Supplement"],
  Meeting: ["Pre-Submission Meeting", "Scientific Advice", "Reliance Review"],
  Renewal: ["Five-Year Renewal", "Annual Report"],
};

export const products = ["Product A (placeholder)", "Product B (placeholder)", "Product C (placeholder)"];
export const people = ["Alex Morgan", "Priya Shah", "Daniel Okafor", "Lena Fischer"];
export const documentSubtypes = ["Cover Letter", "Clinical Study Report", "Quality Overview", "Labeling", "Response Document"];
export const languages = ["English", "French", "Portuguese", "Spanish", "Swahili"];

export const authorities: HealthAuthority[] = [
  {
    id: "tz",
    code: "TZ",
    name: "United Republic of Tanzania (TZ) - Tanzania Medicines and Medical Devices Authority",
    colors: ["#1eb53a", "#fcd116", "#00a3dd"],
    contacts: ["max.smith", "stacy.bell", "ember.smith", "jeremy.smith", "victor.smith", "ashley.smith"].map((n) => `${n}@tz-authority.example`),
  },
  {
    id: "gh",
    code: "GH",
    name: "Republic of Ghana (GH) - Food and Drugs Authority",
    colors: ["#ce1126", "#fcd116", "#006b3f"],
    contacts: ["ama.mensah", "kofi.boateng", "efua.owusu"].map((n) => `${n}@gh-authority.example`),
  },
  {
    id: "ch",
    code: "CH",
    name: "Switzerland (CH) - Swissmedic",
    colors: ["#da291c", "#ffffff", "#da291c"],
    contacts: ["lena.meier", "jonas.keller", "nina.weber", "marc.frei"].map((n) => `${n}@ch-authority.example`),
  },
  {
    id: "br",
    code: "BR",
    name: "Federative Republic of Brazil (BR) - ANVISA",
    colors: ["#009c3b", "#ffdf00", "#002776"],
    contacts: ["ana.souza", "pedro.lima"].map((n) => `${n}@br-authority.example`),
  },
];
