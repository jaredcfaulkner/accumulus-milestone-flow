import { test } from "node:test";
import assert from "node:assert/strict";
import {
  buildInvitation,
  contentNameFromFile,
  documentErrors,
  formatSize,
  invitationStatus,
  milestoneErrors,
  projectErrors,
} from "./model";
import { authorities } from "./sampleData";

const emptyProject = { type: "", subType: "", description: "", eventType: "", eventSubType: "", product: "", manager: "", team: "" };

test("a new project needs every required field", () => {
  assert.equal(projectErrors(emptyProject).length, 6);
  const filled = { ...emptyProject, type: "a", subType: "b", eventType: "c", eventSubType: "d", product: "e", manager: "f" };
  assert.deepEqual(projectErrors(filled), []);
  assert.match(projectErrors({ ...filled, description: "x".repeat(401) }).join(), /400 characters/);
});

test("import needs a file, subtype, language and content name", () => {
  const form = { file: null, subtype: "", language: "", contentName: " ", author: "", submissionDate: "", litigationHold: false };
  assert.equal(documentErrors(form).length, 4);
  assert.deepEqual(documentErrors({ ...form, file: { name: "a.pdf", size: 1 }, subtype: "Labeling", language: "English", contentName: "A" }), []);
});

test("a milestone needs a name, date and at least one authority", () => {
  assert.equal(milestoneErrors({ name: "", date: "", documentIds: [], authorityIds: [] }).length, 3);
  assert.deepEqual(milestoneErrors({ name: "Pre-submission", date: "2026-12-11", documentIds: [], authorityIds: ["tz"] }), []);
});

test("content name is prefilled from the file name", () => {
  assert.equal(contentNameFromFile("Clinical_Study_Report-v2.pdf"), "Clinical Study Report v2");
  assert.equal(contentNameFromFile("cover letter.final.docx"), "cover letter.final");
});

test("file sizes are readable", () => {
  assert.equal(formatSize(900), "900 B");
  assert.equal(formatSize(2048), "2 KB");
  assert.equal(formatSize(3 * 1024 * 1024), "3.0 MB");
});

test("invitations give every recipient a status and roll up to one chip", () => {
  const tz = buildInvitation(authorities[0], "2026-12-11");
  assert.deepEqual(
    tz.recipients.map((r) => r.status),
    ["failed", "accepted", "accepted", "sent", "declined", "pending"],
  );
  assert.equal(invitationStatus(tz), "Accepted");
  assert.equal(tz.recipients[3].pendingAt, undefined);
  assert.equal(invitationStatus({ authorityId: "x", recipients: [{ email: "a", status: "failed", sentAt: "" }] }), "Not delivered");
});
