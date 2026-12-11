import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./tokens/tokens.css";
import "./components/components.css";
import "./features/workspace/workspace.css";
import { Workspace } from "./features/workspace/Workspace";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Workspace />
  </StrictMode>,
);
