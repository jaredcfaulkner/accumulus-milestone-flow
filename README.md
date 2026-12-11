# Accumulus Synergy · Project workflow

A working React build of a regulatory project workflow, made from the **Accumulus Component Library** modals in Figma. A regulatory team can:

1. **Create a project** with a project type, event, product and owner.
2. **Import documents** into it.
3. **Create a milestone meeting**, attach documents and invite health authorities.
4. **View each invitation**, with the status of every invitee.

> Sample data only. Products, people and email addresses are placeholders, and invitation responses are simulated because there's no back end.

## Run it

```bash
npm install
npm run dev        # http://localhost:5173
npm test           # unit tests for validation and invitation status
npm run typecheck
npm run build      # outputs dist/
```

Every push to `main` runs the tests and the type check, builds the app, and deploys it to GitHub Pages (`.github/workflows/deploy.yml`).

## From Figma to code

The Accumulus Component Library is built on Material UI. Its Figma components link to MUI docs (DialogTitle, Select, Text Field, Switch, Button), so the code follows MUI's component names and props.

### Tokens

Figma styles became CSS variables in [`src/tokens/tokens.css`](src/tokens/tokens.css), with the Figma style name beside each one.

| Figma style | Token |
| --- | --- |
| Light/Primary/Main `#007B99` | `--ac-primary` |
| Light/Info/Main `#0288D1`, Light Blue/50 `#E1F5FE` | `--ac-info-main`, `--ac-light-blue-50` (drop zone) |
| Blue Gray/50 `#ECEFF1` | `--ac-blue-gray-50` (DialogActions bar) |
| Typography/H6 (Readex Pro 500, 20px) | `--ac-h6` (dialog titles) |
| Typography/Body 1 (Inter 400, 16px) | `--ac-body1` |
| Components/Button Medium (Readex Pro 500, 14px) | `--ac-button` |
| Elevation/24 | `--ac-elevation-24` (dialogs) |
| Medium Modal (600px), Large Modal (750px) | `--ac-dialog-md`, `--ac-dialog-lg` |

Icons (file-plus, dropdown arrow, check and close) are the library's own SVGs, exported from Figma into [`src/icons/icons.tsx`](src/icons/icons.tsx).

### Components

| Figma component | Code |
| --- | --- |
| Modal/Modal with DialogTitle · DialogContent · DialogActions slots | [`Dialog`](src/components/Dialog.tsx), with `size="md"` (600px) or `"lg"` (750px) |
| Button/Text, Button/Contained, Button/Outlined | [`Button`](src/components/Button.tsx) `variant` |
| Text Field/Outlined, Select/Outlined | [`TextField`, `Select`](src/components/Fields.tsx), outlined with floating labels |
| Switch | [`Switch`](src/components/Fields.tsx) |
| Import Document "Slot 01" drop zone | [`FileDropzone`](src/components/Fields.tsx) |
| Chip/Outlined, initials avatar | [`Chip`, `Avatar`](src/components/Display.tsx) |

### Modals built from the Modal Styles page

| Figma variant | Code | Behavior |
| --- | --- | --- |
| Style=Create New Project | `CreateProjectDialog` | Sub-type lists depend on the type chosen; description counter (0/400); Create stays disabled until the required fields are filled |
| Style=Import Document | `ImportDocumentDialog` | Drag and drop or pick a file; Content Name prefilled from the file name; Litigation Hold switch |
| Style=Create Milestone v3 | `CreateMilestoneDialog` | Attach project documents; invite health authorities, with a live count |
| Dialog · View Invitation (750px) | `ViewInvitationDialog` | Sent → Pending → Accepted/Declined timeline per invitee, with a status chip for each authority |

All four share one `Dialog`, so focus handling, Escape, backdrop clicks and the footer actions behave the same everywhere.

### Where the build differs from Figma

- **Create New Project:** the Figma primary button reads "Import", which looks like it was carried over from the Import Document modal. The build uses "Create".
- **Create Milestone:** the v3 design has no name or date fields, and picks health authorities from a dropdown. The build adds Milestone Name and Meeting Date, and uses a checklist so several authorities can be invited at once.

## Code structure

```
src/
  tokens/tokens.css              Figma styles as CSS variables
  icons/icons.tsx                SVG icons exported from Figma
  components/                    Dialog, Button, fields, Chip, Avatar
  features/workspace/
    Workspace.tsx                Page that connects the four modals
    dialogs.tsx                  Create Project, Import Document, Create Milestone, View Invitation
    model.ts / model.test.ts     Validation, content-name prefill, invitation status (tested)
    sampleData.ts                Placeholder options and health authorities
```

## How it was built

1. **Started from the design:** the Modal Styles and Guidelines pages of the Accumulus Component Library in Figma.
2. **Pulled the design into code** with Claude Code and the Figma MCP server, reading each modal's structure, styles and icons.
3. **Built it in small commits:** tokens and icons, then components, then the model and tests, then the modals and the workspace.
4. **Checked it against Figma** by rendering each modal in a headless browser and comparing it with the Figma frames.
5. **Shipped it through Git.** CI runs the tests and the type check, then deploys to GitHub Pages.
