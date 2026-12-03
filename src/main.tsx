import React from "react";
import ReactDOM from "react-dom/client";
import { HashRouter } from "react-router-dom";
import App from "./App";
import "./styles.css";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <HashRouter>
      <App />
    </HashRouter>
  </React.StrictMode>,
);

if ("serviceWorker" in navigator && window.location.protocol !== "file:") {
  window.addEventListener("load", async () => {
    try {
      const registration = await navigator.serviceWorker.register(`${import.meta.env.BASE_URL}service-worker.js`);
      const notifyWhenWaiting = () => {
        if (registration.waiting && navigator.serviceWorker.controller) {
          window.dispatchEvent(new Event("vexakit:updateavailable"));
        }
      };
      registration.addEventListener("updatefound", () => {
        registration.installing?.addEventListener("statechange", notifyWhenWaiting);
      });
      notifyWhenWaiting();
    } catch (error) {
      console.error("VexaKit offline support could not be registered.", error);
    }
  });
}
