import { render } from "preact";
import { App } from "./app";
import "./index.css";
import "./i18n";

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("/sw.js");
  });
}

const root = document.getElementById("app");
if (root) render(<App />, root);
