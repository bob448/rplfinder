import type { RefObject } from "react";
import type {
    ThumbnailBatchRequest,
    UserInfoResponseItem,
} from "../roblox/api/schema.js";
import {
    getAllPlaceServers,
    getThumbnailBatch,
    getUserInfo,
} from "../roblox/api/wrappers.js";
import { clamp } from "../utils/math.js";

export interface FindPlayerResult {
    userThumb: string;
    userInfo: UserInfoResponseItem;
    playerServerId: string;
    findChance: number;
}

export async function findPlayer(
    placeId: number,
    username: string,
    setProgress?: (value: number) => void,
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
            type: "AvatarHeadShot",
        },
    ]);

    if (!userThumbnailBatch.data[0]?.imageUrl)
        throw new Error(`Could not get user's thumbnail.`);

    let userPictureUrl: string = userThumbnailBatch.data[0].imageUrl;

    const placeServersGenerator = getAllPlaceServers(
        placeId,
        0,
        undefined,
        100,
    );

    const thumbnailBatchRequests: ThumbnailBatchRequest[] = [[]];
    let currentBatchRequest = 0;

    let chanceData: [number, number][] = [];

    for await (const serverPage of placeServersGenerator) {
        for (const server of serverPage) {
            for (const token of server.playerTokens) {
                if (thumbnailBatchRequests[currentBatchRequest]!.length >= 70) {
                    currentBatchRequest++;
                    thumbnailBatchRequests[currentBatchRequest] = [];
                }

                thumbnailBatchRequests[currentBatchRequest]!.push({
                    size: "150x150",
                    type: "AvatarHeadshot",
                    format: "webp",
                    targetId: 0,
                    requestId: server.id,
                    token,
                });
            }

            chanceData.push([server.playing, server.playerTokens.length]);
        }
    }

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

        if (setProgress) {
            setProgress((i / thumbnailBatchRequests.length) * 100);
        }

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
