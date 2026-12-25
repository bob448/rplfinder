import type { FindPlayerResult } from "../../roblox/api/wrappers.js";

import "./SearchResult.css";

export interface SearchResultArgs {
    result?: FindPlayerResult;
    placeId: number;
}

export function SearchResult({ result, placeId }: SearchResultArgs) {
    if (!result) return <></>;

    return (
        <div className="rpl-flex row center rpl-search-result">
            <img
                className="rpl-user-thumb"
                alt="Found user picture"
                src={result.userThumb}
            />
            <p className="rpl-username">
                {result.userInfo.displayName}{" "}
                {result.userInfo.name != result.userInfo.displayName
                    ? `(${result.userInfo.name})`
                    : ""}
            </p>
            <a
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
                    rpl-button
                    rpl-join-server-button"
                href={`roblox://experiences/start?placeId=${placeId}&gameInstanceId=${result.playerServerId}`}
            >
                Join
            </a>
        </div>
    );
}
