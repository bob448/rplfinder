export interface ThumbnailBatchRequestItem {
    requestId?: string;
    targetId: number;
    token?: string;
    alias?: string;
    type: string;
    size: string;
    format?: string;
    isCircular?: boolean;
    accessContext?: string;
    headShape?: string;
    includeBackground?: boolean;
    includeProfileFrame?: boolean;
}

export type ThumbnailBatchRequest = ThumbnailBatchRequestItem[];

export interface ThumbnailBatchResponseItem {
    requestId: string;
    errorCode: number;
    errorMessage: string;
    targetId: number;
    state: string;
    imageUrl?: string;
    version?: string;
}

export interface ThumbnailBatchResponse {
    data: ThumbnailBatchResponseItem[];
}
export interface PlaceServersItem {
    id: string;
    maxPlayers: number;
    playing: number;
    playerTokens: string[];
    players: {
        id: number;
        name: string;
        displayName: string;
        playerToken: string;
    }[];
    fps: number;
    friendCount: number;
}
export interface PlaceServersError {
    code: number;
    message: string;
}

export interface PlaceServers {
    previousPageCursor?: string;
    nextPageCursor?: string;
    data?: PlaceServersItem[];
    errors?: PlaceServersError[];
}

export interface UserInfoRequest {
    usernames: string[];
    excludeBannedUsers: boolean;
}

export interface UserInfoResponseItem {
    requestedUsername: string;
    hasVerifiedBadge: boolean;
    id: number;
    name: string;
    displayName: string;
}

export interface UserInfoResponse {
    data: UserInfoResponseItem[];
}
