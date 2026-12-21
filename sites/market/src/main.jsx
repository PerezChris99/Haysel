import React from "react";
import {createRoot} from "react-dom/client";
import "@shared/styles/globals.css";
import "@shared/i18n.js";
import {RootErrorBoundary} from "@shared/components/RootErrorBoundary.jsx";
import App from "./App.jsx";

const mountNode=document.getElementById("root");
if(!mountNode)throw new Error("Haysel application mount node #root is missing.");
window.__HAYSEL_APP_BUILD_VERSION__=__HAYSEL_BUILD_VERSION__;

createRoot(mountNode).render(
  <RootErrorBoundary>
    <React.StrictMode>
      <App/>
    </React.StrictMode>
  </RootErrorBoundary>
);
