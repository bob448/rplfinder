import { clamp } from "../../utils/math.js";
import "./ProgressBar.css";

export interface ProgressBarArgs {
    value: number;
    enabled?: boolean;
    name?: string;
}

export function ProgressBar({ value, enabled, name }: ProgressBarArgs) {
    if (!enabled) return <></>;

    const clampedValue = clamp(value, 0, 100);

    return (
        <div className="rpl-progress-container">
            <div className="rpl-progress">
                <div style={{ width: `${clampedValue}%` }}>
                    {clampedValue.toFixed(0)}%
                </div>
            </div>
            <p
                className="rpl-prog-name"
                style={{ display: name ? undefined : "none" }}
            >
                {name}
            </p>
        </div>
    );
}
