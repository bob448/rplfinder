const serversContainerSelector =
    ".game-instances.active > #running-game-instances-container > div.flex-col.padding-x-large";

export function getServersContainer(): Promise<HTMLDivElement> {
    return new Promise(async (resolve, reject) => {
        let serversContainer: HTMLDivElement | null = document.querySelector(
            serversContainerSelector,
        );

        if (serversContainer) resolve(serversContainer);

        let mutationObserver = new MutationObserver(() => {
            serversContainer = document.querySelector(serversContainerSelector);

            if (serversContainer) {
                mutationObserver.disconnect();
                resolve(serversContainer);
            }
        });

        mutationObserver.observe(document.body, {
            childList: true,
            subtree: true,
        });
    });
}
