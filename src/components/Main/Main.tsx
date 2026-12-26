import { useState, type ReactNode, type SubmitEvent } from "react";

import "./Main.css";
import { SearchResult } from "../SearchResult/SearchResult.js";
import {
    findPlayer,
    type FindPlayerResult,
    type FindProgress,
} from "../../roblox/findPlayer.js";
import { robloxBlueButton } from "../../utils/css.js";
import { stateWrapper } from "../../types/State.js";
import { ProgressBars } from "./ProgressBars/ProgressBars.js";

// Get the ID right after /games/, so numbers in the game's name are ignored
const placeIdMatch = location.pathname.match(/\/games\/(\d+)/);
const placeId = placeIdMatch ? Number(placeIdMatch[1]) : undefined;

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
        listTokenProgress: {
            state: stateWrapper(useState(0)),
            enabledState: stateWrapper(useState(true)),
            numberState: stateWrapper(useState(0)),
        },
    };

    function resetProgressBars() {
        progressBars.findProgress.enabledState.set(false);
        progressBars.findProgress.numberState!.set(0);
        progressBars.findProgress.state.set(0);

        progressBars.listServerProgress.enabledState.set(true);
        progressBars.listServerProgress.numberState!.set(0);
        progressBars.listServerProgress.state.set(0);

        progressBars.listTokenProgress.enabledState.set(true);
        progressBars.listTokenProgress.numberState!.set(0);
        progressBars.listTokenProgress.state.set(0);
    }

    function onFormSubmit(ev: SubmitEvent) {
        ev.preventDefault();
        setFormError(undefined);

        if (username.length == 0) return;

        // Can't search without a place ID
        if (placeId === undefined) {
            setFormError(<>Could not find the place ID in this page's URL.</>);
            return;
        }

        setFormLoading(true);
        setSearchResult(undefined);
        setLoadProgress(0);
        resetProgressBars();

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
            {formLoading && <ProgressBars progress={progressBars} />}
            {searchResult && placeId !== undefined && (
                <div className="rpl-result-container">
                    <SearchResult placeId={placeId} result={searchResult} />
                </div>
            )}
        </div>
    );
}

console.log(`rplfinder: Got place id: ${placeId}`);
