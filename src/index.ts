import { getServersContainer } from "./roblox/getServersContainer.js";

import "./index.css";
import { injectReactApp } from "./utils/react.js";

getServersContainer().then(injectReactApp);
