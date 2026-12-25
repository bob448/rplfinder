import { setQueryParamIfDefined } from "../../utils/queryParams.js";
import { sleep } from "../../utils/sleep.js";
import {
    placeServersEndpoint,
    thumbnailBatchEndpoint,
    userInfoEndpoint,
} from "./endpoints.js";
import type {
    PlaceServers,
    PlaceServersItem,
    ThumbnailBatchRequest,
    ThumbnailBatchRequestItem,
    ThumbnailBatchResponse,
    UserInfoRequest,
    UserInfoResponse,
    UserInfoResponseItem,
} from "./schema.js";

/**
 * Throws `Error` if `response.ok` is false.
 *
 * `notOkMsg` can contain `{status}` and `{statusText}` which will be replaced
 * by the corresponding values.
 *
 * @throws `Error` if `response.ok` is false.
 * @param response The response to check.
 * @param notOkMsg Replaces the error message if it is not undefined.
 */
export function ensureOk(response: Response, notOkMsg?: string) {
    if (!response.ok)
        throw new Error(
            notOkMsg
                ? notOkMsg
                      .replace("{status}", response.status.toString())
                      .replace("{statusText}", response.statusText)
                : `Response was not ok: \
Status code: ${response.status}, \
Status text: "${response.statusText}"`,
        );
}

export async function requestThumbnailBatch(
    request: ThumbnailBatchRequest,
): Promise<Response> {
    return await fetch(thumbnailBatchEndpoint, {
        body: JSON.stringify(request),
        method: "POST",
    });
}

export async function getThumbnailBatch(
    request: ThumbnailBatchRequest,
): Promise<ThumbnailBatchResponse> {
    const response = await requestThumbnailBatch(request);

    ensureOk(response);

    return (await response.json()) as ThumbnailBatchResponse;
}
export async function requestPlaceServers(
    placeId: number | string,
    serverType: number | string,
    orderBy?: string | number,
    limit?: string | number,
    cursor?: string,
    excludeFullGames?: boolean,
): Promise<Response> {
    const queryParams = new URLSearchParams();

    setQueryParamIfDefined(queryParams, "orderBy", orderBy);
    setQueryParamIfDefined(queryParams, "limit", limit);
    setQueryParamIfDefined(queryParams, "cursor", cursor);
    setQueryParamIfDefined(queryParams, "excludeFullGames", excludeFullGames);

    let requestUrl = placeServersEndpoint
        .replace("{placeId}", placeId.toString())
        .replace("{serverType}", serverType.toString());

    if (queryParams.size > 0) requestUrl += `?${queryParams}`;

    return await fetch(requestUrl, {
        credentials: "include",
    });
}

export async function getPlaceServers(
    placeId: number | string,
    serverType: number | string,
    orderBy?: string | number,
    limit?: string | number,
    cursor?: string,
    excludeFullGames?: boolean,
): Promise<PlaceServers> {
    const response = await requestPlaceServers(
        placeId,
        serverType,
        orderBy,
        limit,
        cursor,
        excludeFullGames,
    );

    ensureOk(response);

    return (await response.json()) as PlaceServers;
}

export const placeServersDelay = 300;
export const placeServersRateLimitDelay = 45 * 1000;

/**
 * This endpoint has a rate limit without authentication, so this function may take some time to complete
 * if you are not logged in.
 */
export async function* getAllPlaceServers<Id extends number | string>(
    placeId: Id,
    serverType: number | string,
    orderBy?: string | number,
    limit?: string | number,
    excludeFullGames?: boolean,
): AsyncGenerator<PlaceServersItem[]> {
    let response = await requestPlaceServers(
        placeId,
        serverType,
        orderBy,
        limit,
        undefined,
        excludeFullGames,
    );
    let placeServers: PlaceServers = (await response.json()) as PlaceServers;
    let cursor: string | undefined = placeServers.nextPageCursor;

    if (response.ok && placeServers.data) yield placeServers.data;

    // status code 429 means rate limited for this endpoint.
    // when rate limited, a minute has to go by before another request is made.
    while (cursor || response.status == 429) {
        if (response.status == 429) await sleep(placeServersRateLimitDelay);

        response = await requestPlaceServers(
            placeId,
            serverType,
            orderBy,
            limit,
            cursor,
            excludeFullGames,
        );

        if (!response.ok) {
            continue;
        }

        placeServers = (await response.json()) as PlaceServers;
        cursor = placeServers.nextPageCursor;

        yield placeServers.data!;

        await sleep(placeServersDelay);
    }
}

export async function requestUserInfo(
    request: UserInfoRequest,
): Promise<Response> {
    return await fetch(userInfoEndpoint, {
        method: "POST",
        body: JSON.stringify(request),
    });
}
export async function getUserInfo(
    request: UserInfoRequest,
): Promise<UserInfoResponse> {
    const response = await requestUserInfo(request);

    ensureOk(response);

    return (await response.json()) as UserInfoResponse;
}
