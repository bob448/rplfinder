export function setQueryParamIfDefined(
    queryParams: URLSearchParams,
    key: string,
    value?: unknown,
): boolean {
    if (value == undefined) return false;

    queryParams.set(key, String(value));

    return true;
}
