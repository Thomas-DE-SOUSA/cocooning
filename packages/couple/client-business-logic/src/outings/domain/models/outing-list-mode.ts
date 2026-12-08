// R15: « Nos dates » and « Mes dates » show as a list or as a map, with the same search and filters.
export const OutingListModeEnum = {
    LIST: 'LIST',
    MAP: 'MAP',
} as const;

export type OutingListMode =
    (typeof OutingListModeEnum)[keyof typeof OutingListModeEnum];
