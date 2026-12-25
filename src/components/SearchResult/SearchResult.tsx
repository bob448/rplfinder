import { robloxBlueButton } from "../../utils/css.js";
import type { FindPlayerResult } from "../../roblox/findPlayer.js";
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
                className={`${robloxBlueButton} rpl-button rpl-join-server-button`}
                href={`roblox://experiences/start?placeId=${placeId}&gameInstanceId=${result.playerServerId}`}
            >
                Join
            </a>
        </div>
    );
}
