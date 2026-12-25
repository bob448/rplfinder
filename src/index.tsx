import { StrictMode } from "react";
import { getServersContainer } from "./roblox/getServersContainer.js";
import { createRoot } from "react-dom/client";
import { App } from "./App.js";

import "./index.css";

getServersContainer().then((serversContainer) => {
    const rootDiv = document.createElement("div");
    rootDiv.id = "rpl-root";

    serversContainer.insertBefore(rootDiv, serversContainer.firstChild);

    createRoot(rootDiv).render(
        <StrictMode>
            <App />
        </StrictMode>,
    );
});
