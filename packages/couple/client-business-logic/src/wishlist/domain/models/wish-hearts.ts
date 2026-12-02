import {
    type WishDesireLevel,
    WishDesireLevelEnum,
} from '@cocooning/couple-shared-kernel/enums';

const HEARTS: Readonly<Record<WishDesireLevel, number>> = {
    [WishDesireLevelEnum.HIGH]: 3,
    [WishDesireLevelEnum.MEDIUM]: 2,
    [WishDesireLevelEnum.LOW]: 1,
};

// R4: « Coup de cœur » shows three hearts, « Très envie » two, « Petite envie » one.
export const wishHeartCount = (desireLevel: WishDesireLevel): number =>
    HEARTS[desireLevel];
