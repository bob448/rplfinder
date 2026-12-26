import type { FindProgress } from "../../../roblox/findPlayer.js";
import { ProgressBar } from "../../ProgressBar/ProgressBar.js";
import "./ProgressBars.css";

export interface ProgressBarsArgs {
    progress: FindProgress;
}

export function ProgressBars({ progress }: ProgressBarsArgs) {
    return (
        <div className="rpl-progress-bars">
            <ProgressBar
                enabled={progress.findProgress.enabledState.get()}
                value={progress.findProgress.state.get()}
                name={`comparing players.. (${progress.findProgress.numberState!.get()})`}
            />
            <div className="rpl-prog-sep" />
            <ProgressBar
                enabled={progress.listServerPageProgress.enabledState.get()}
                value={progress.listServerPageProgress.state.get()}
                name={`getting server pages.. (${progress.listServerPageProgress.numberState!.get()})`}
            />
            <div className="rpl-prog-sep" />
            <ProgressBar
                enabled={progress.listServerProgress.enabledState.get()}
                value={progress.listServerProgress.state.get()}
                name={`getting servers.. (${progress.listServerProgress.numberState!.get()})`}
            />
            <div className="rpl-prog-sep" />
            <ProgressBar
                enabled={progress.listTokenProgress.enabledState.get()}
                value={progress.listTokenProgress.state.get()}
                name={`getting players.. (${progress.listTokenProgress.numberState!.get()})`}
            />
        </div>
    );
}
