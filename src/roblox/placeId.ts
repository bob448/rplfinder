export function getPlaceId(): number | undefined {
    const pathParts = location.pathname.split("/");

    // get the last part of the path
    // if the last part is undefined (trailing slash),
    // get the second last part instead.
    let placeIdStr = pathParts.pop() || pathParts.pop();

    if (placeIdStr) {
        let parsed = Number.parseInt(placeIdStr);

        if (isNaN(parsed)) {
            // roblox games urls have the game name
            // at the end after the placeid, so try one more time.
            placeIdStr = pathParts.pop();
            parsed = Number.parseInt(placeIdStr ?? "");
        }

        return isNaN(parsed) ? undefined : parsed;
    }

    return undefined;
}
