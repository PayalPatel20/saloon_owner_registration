import React from "react";
import { createRoot } from "react-dom/client";
import OwnerRegistration from "./OwnerRegistration.jsx";
import "./styles.css";

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <OwnerRegistration />
  </React.StrictMode>
);
