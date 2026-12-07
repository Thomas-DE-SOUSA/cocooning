// R12 to R14 of outings: a date of the list, or done and kept in « Souvenirs ».
export const OutingStatusEnum = {
    PLANNED: 'PLANNED',
    DONE: 'DONE',
} as const;

export type OutingStatus =
    (typeof OutingStatusEnum)[keyof typeof OutingStatusEnum];
