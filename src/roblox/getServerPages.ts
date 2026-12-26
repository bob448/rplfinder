import type { PlaceServers, PlaceServersItem } from "internal-roblox-api/schema";
import { requestPlaceServers } from "internal-roblox-api/wrappers";

const pageDelay = 100;
const rateLimitDelay = 3000;
const errorDelay = 1000;
const maxErrorRetries = 3;

function sleep(ms: number) {
    return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function* getServerPages(
    placeId: number,
): AsyncGenerator<PlaceServersItem[]> {
    let cursor: string | undefined;
    let errorRetries = 0;

    while (true) {
        const response = await requestPlaceServers(
            placeId,
            0,
            true,
            undefined,
            undefined,
            100,
            cursor,
        );

        // Rate limited: wait, then try the same page again
        if (response.status === 429) {
            await sleep(rateLimitDelay);
            continue;
        }

        // Other errors: retry a few times, then give up
        if (!response.ok) {
            if (errorRetries >= maxErrorRetries)
                throw new Error(
                    `Could not load servers (status ${response.status}).`,
                );

            errorRetries++;
            await sleep(errorDelay);
            continue;
        }

        errorRetries = 0;

        const page = (await response.json()) as PlaceServers;
        yield page.data ?? [];

        // No cursor means this was the last page
        if (!page.nextPageCursor) return;

        cursor = page.nextPageCursor;
        await sleep(pageDelay);
    }
}
