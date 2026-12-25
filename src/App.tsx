import "./App.css";
import { Main } from "./components/Main/Main.js";

export function App() {
    return (
        <div className="rpl-container rpl-flex col">
            <div className="rpl-header rpl-flex col center">
                <h2>RPlFinder</h2>
                <hr />
            </div>
            <Main />
        </div>
    );
}
