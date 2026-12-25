import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "../App.js";

export function injectReactApp(element: HTMLElement) {
    const rootDiv = document.createElement("div");
    rootDiv.id = "rpl-root";

    element.insertBefore(rootDiv, element.firstChild);

    createRoot(rootDiv).render(
        <StrictMode>
            <App />
        </StrictMode>,
    );
}
