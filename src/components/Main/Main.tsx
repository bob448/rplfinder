import { useEffect, useState, type ReactNode, type SubmitEvent } from "react";

import "./Main.css";
import { getPlaceId } from "../../roblox/placeId.js";
import { SearchResult } from "../SearchResult/SearchResult.js";
import { findPlayer, type FindPlayerResult } from "../../utils/findPlayer.js";

const placeId = getPlaceId()!;

export function Main() {
    const [username, setUsername] = useState<string | undefined>();
    const [formLoading, setFormLoading] = useState(false);
    const [formError, setFormError] = useState<ReactNode | undefined>(
        undefined,
    );
    const [loadProgress, setLoadProgress] = useState(0);
    const [searchResult, setSearchResult] = useState<
        FindPlayerResult | undefined
    >(undefined);

    function onFormSubmit(ev: SubmitEvent) {
        ev.preventDefault();
        setFormError(undefined);

        if (!username) return;

        setFormLoading(true);
        setSearchResult(undefined);
        setLoadProgress(0);

        findPlayer(placeId, username, setLoadProgress)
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
                    className="foundation-web-button
                        relative
                        clip
                        group/interactable
                        focus-visible:outline-focus
                        disabled:outline-none
                        cursor-pointer
                        relative
                        clip
                        flex
                        items-center
                        justify-center
                        stroke-none
                        padding-y-none
                        select-none
                        radius-medium
                        text-label-medium
                        height-1000
                        padding-x-medium
                        bg-action-emphasis
                        content-action-emphasis
                        width-full
                        rpl-button"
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
                <div className="rpl-progress">
                    <div
                        style={{ width: `${loadProgress}%` }}
                        hidden={!formLoading}
                    >
                        {loadProgress.toFixed(0)}%
                    </div>
                </div>
            )}
            <SearchResult placeId={placeId} result={searchResult} />
        </div>
    );
}

console.log(`rplfinder: Got place id: ${placeId}`);
