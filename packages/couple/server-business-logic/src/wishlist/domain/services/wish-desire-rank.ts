import {
    type WishDesireLevel,
    WishDesireLevelEnum,
} from '@cocooning/couple-shared-kernel/enums';

const RANKS: Readonly<Record<WishDesireLevel, number>> = {
    [WishDesireLevelEnum.HIGH]: 0,
    [WishDesireLevelEnum.MEDIUM]: 1,
    [WishDesireLevelEnum.LOW]: 2,
};

// R4: the coups de cœur first; the database sorts on this rank, stored next to the level.
export const wishDesireRankOf = (level: WishDesireLevel): number =>
    RANKS[level];
