import { useState, type ReactNode, type SubmitEvent } from "react";

import "./Main.css";
import { getPlaceId } from "internal-roblox-api/link";
import { SearchResult } from "../SearchResult/SearchResult.js";
import {
    findPlayer,
    type FindPlayerResult,
    type FindProgress,
} from "../../roblox/findPlayer.js";
import { robloxBlueButton } from "../../utils/css.js";
import { ProgressBar } from "../ProgressBar/ProgressBar.js";
import { stateWrapper } from "../../types/state.js";

const placeId = getPlaceId(location.href)!;

export function Main() {
    const [username, setUsername] = useState<string>("");
    const [formLoading, setFormLoading] = useState(false);
    const [formError, setFormError] = useState<ReactNode | undefined>(
        undefined,
    );
    const [loadProgress, setLoadProgress] = useState(0);
    const [searchResult, setSearchResult] = useState<
        FindPlayerResult | undefined
    >(undefined);

    const progressBars: FindProgress = {
        findProgress: {
            state: stateWrapper(useState(0)),
            enabledState: stateWrapper(useState(false)),
            numberState: stateWrapper(useState(0)),
        },
        listServerProgress: {
            state: stateWrapper(useState(0)),
            enabledState: stateWrapper(useState(true)),
            numberState: stateWrapper(useState(0)),
        },
        listServerPageProgress: {
            state: stateWrapper(useState(0)),
            enabledState: stateWrapper(useState(true)),
            numberState: stateWrapper(useState(0)),
        },
        listTokenProgress: {
            state: stateWrapper(useState(0)),
            enabledState: stateWrapper(useState(true)),
            numberState: stateWrapper(useState(0)),
        },
    };

    function onFormSubmit(ev: SubmitEvent) {
        ev.preventDefault();
        setFormError(undefined);

        if (username.length == 0) return;

        setFormLoading(true);
        setSearchResult(undefined);
        setLoadProgress(0);

        findPlayer(placeId, username, progressBars)
            .then((result) => {
                if (typeof result == "number") {
                    // no player was found

                    setFormError(
                        <>
                            No player found. The current chance to find a player
                            is <b>{result.toFixed(2)}%</b>. You may find them if
                            you try again.
                        </>,
                    );
                } else setSearchResult(result);

                setFormLoading(false);
            })
            .catch((err) => {
                setFormError(<>Error while finding player: "{String(err)}"</>);
                setFormLoading(false);
            });
    }

    return (
        <div className="rpl-main rpl-flex col center">
            <form
                className="rpl-search-form rpl-flex row center"
                onSubmit={onFormSubmit}
            >
                <input
                    required
                    id="rpl-username-input"
                    value={username}
                    onChange={(ev) => setUsername(ev.target.value)}
                    placeholder="Username..."
                    className="input-field new-input-field"
                    disabled={formLoading}
                />
                <button
                    type="submit"
                    id="rpl-submit-button"
                    className={`rpl-button ${robloxBlueButton}`}
                    disabled={formLoading}
                >
                    Search
                </button>
            </form>
            {formError && (
                <p className="rpl-form-hint" hidden={formError === undefined}>
                    {formError}
                </p>
            )}
            {formLoading && (
                <div className="rpl-progress-bars">
                    <ProgressBar
                        enabled={progressBars.findProgress.enabledState.get()}
                        value={progressBars.findProgress.state.get()}
                        name={`comparing players.. (${progressBars.findProgress.numberState!.get()})`}
                    />
                    <div className="rpl-prog-sep" />
                    <ProgressBar
                        enabled={progressBars.listServerPageProgress.enabledState.get()}
                        value={progressBars.listServerPageProgress.state.get()}
                        name={`getting server pages.. (${progressBars.listServerPageProgress.numberState!.get()})`}
                    />
                    <div className="rpl-prog-sep" />
                    <ProgressBar
                        enabled={progressBars.listServerProgress.enabledState.get()}
                        value={progressBars.listServerProgress.state.get()}
                        name={`getting servers.. (${progressBars.listServerProgress.numberState!.get()})`}
                    />
                    <div className="rpl-prog-sep" />
                    <ProgressBar
                        enabled={progressBars.listTokenProgress.enabledState.get()}
                        value={progressBars.listTokenProgress.state.get()}
                        name={`getting players.. (${progressBars.listTokenProgress.numberState!.get()})`}
                    />
                </div>
            )}
            <div className="rpl-result-container">
                <SearchResult placeId={placeId} result={searchResult} />
            </div>
        </div>
    );
}

console.log(`rplfinder: Got place id: ${placeId}`);
