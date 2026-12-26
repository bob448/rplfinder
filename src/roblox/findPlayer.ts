import type {
    ThumbnailBatchRequest,
    UserInfoResponseItem,
} from "internal-roblox-api/schema";
import {
    getAllPlaceServers,
    getThumbnailBatch,
    getUserInfo,
} from "internal-roblox-api/wrappers";
import { clamp } from "../utils/math.js";
import type { StateWrapper } from "../types/state.js";

export interface FindPlayerResult {
    userThumb: string;
    userInfo: UserInfoResponseItem;
    playerServerId: string;
    findChance: number;
}

export interface FindProgressItem {
    state: StateWrapper<number>;
    enabledState: StateWrapper<boolean>;
    numberState?: StateWrapper<number>;
}

export interface FindProgress {
    findProgress: FindProgressItem;
    listServerProgress: FindProgressItem;
    listServerPageProgress: FindProgressItem;
    listTokenProgress: FindProgressItem;
}

function setFindProgress(
    progress?: FindProgressItem,
    state?: number,
    enabled?: boolean,
    number?: number,
) {
    if (progress) {
        if (state !== undefined) progress.state.set(state);
        if (enabled !== undefined) progress.enabledState.set(enabled);
        if (progress.numberState !== undefined && number !== undefined)
            progress.numberState.set(number);
    }
}
function disableFindProgress(progress?: FindProgressItem) {
    setFindProgress(progress, undefined, false, undefined);
}
function enableFindProgress(progress?: FindProgressItem) {
    setFindProgress(progress, undefined, true, undefined);
}

export async function findPlayer(
    placeId: number,
    username: string,
    progress?: FindProgress,
): Promise<FindPlayerResult | number> {
    const userInfo = (
        await getUserInfo({
            excludeBannedUsers: true,
            usernames: [username],
        })
    ).data[0];

    if (!userInfo)
        throw new Error(
            `Could not get userid from username "${username}". The user may be banned.`,
        );

    const userId = userInfo.id;

    const userThumbnailBatch = await getThumbnailBatch([
        {
            targetId: userId,
            size: "150x150",
            format: "webp",
            type: "Avatar",
        },
    ]);

    if (!userThumbnailBatch.data[0]?.imageUrl)
        throw new Error(`Could not get user's thumbnail.`);

    let userPictureUrl: string = userThumbnailBatch.data[0].imageUrl;

    const placeServersGenerator = getAllPlaceServers(
        placeId,
        0,
        true,
        undefined,
        undefined,
        100,
    );

    const thumbnailBatchRequests: ThumbnailBatchRequest[] = [[]];
    let currentBatchRequest = 0;

    let chanceData: [number, number][] = [];

    let serverPageI = 0;
    for await (const serverPage of placeServersGenerator) {
        serverPageI++;

        for (let pageI = 0; pageI < serverPage.length; pageI++) {
            const server = serverPage[pageI]!;

            for (
                let tokenI = 0;
                tokenI < server.playerTokens.length;
                tokenI++
            ) {
                const token = server.playerTokens[tokenI]!;

                if (thumbnailBatchRequests[currentBatchRequest]!.length >= 70) {
                    currentBatchRequest++;
                    thumbnailBatchRequests[currentBatchRequest] = [];
                }

                thumbnailBatchRequests[currentBatchRequest]!.push({
                    size: "150x150",
                    type: "Avatar",
                    format: "webp",
                    targetId: 0,
                    requestId: server.id,
                    token,
                });

                setFindProgress(
                    progress?.listTokenProgress,
                    ((tokenI + 1) / server.playerTokens.length) * 100,
                    undefined,
                    tokenI + 1,
                );
            }

            chanceData.push([server.playing, server.playerTokens.length]);

            setFindProgress(
                progress?.listServerProgress,
                ((pageI + 1) / serverPage.length) * 100,
                undefined,
                pageI + 1,
            );
        }

        setFindProgress(
            progress?.listServerPageProgress,
            ((serverPageI + 1) / serverPage.length) * 100,
            undefined,
            serverPageI + 1,
        );
    }

    disableFindProgress(progress?.listServerProgress);
    disableFindProgress(progress?.listServerPageProgress);
    disableFindProgress(progress?.listTokenProgress);

    enableFindProgress(progress?.findProgress);

    let findChances = chanceData.map(
        ([playing, numberOfTokens]) => numberOfTokens / playing,
    );
    let findChanceAvg = clamp(
        (findChances.reduce((previous, current) => previous + current) /
            findChances.length) *
            100,
        0,
        100,
    );

    let playerServerId: string | undefined;

    for (let i = 0; i < thumbnailBatchRequests.length; i++) {
        const thumbnailBatchRequest = thumbnailBatchRequests[i]!;

        const thumbnailBatch = await getThumbnailBatch(thumbnailBatchRequest);

        setFindProgress(
            progress?.findProgress,
            ((i + 1) / thumbnailBatchRequests.length) * 100,
            undefined,
            i + 1,
        );

        for (const thumbnail of thumbnailBatch.data) {
            if (thumbnail.imageUrl === userPictureUrl) {
                playerServerId = thumbnail.requestId;
                break;
            }
        }

        if (playerServerId) break;
    }

    return playerServerId !== undefined
        ? {
              playerServerId,
              userThumb: userPictureUrl,
              userInfo,
              findChance: findChanceAvg,
          }
        : findChanceAvg;
}
