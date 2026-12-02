import { WishDesireLevelEnum } from '@cocooning/couple-shared-kernel/enums';
import { wishHeartCount } from './wish-hearts';

describe('Feature: the hearts of a desire level (R4)', () => {
    it.each([
        [WishDesireLevelEnum.HIGH, 3],
        [WishDesireLevelEnum.MEDIUM, 2],
        [WishDesireLevelEnum.LOW, 1],
    ])('shows %s with %i hearts', (desireLevel, hearts) => {
        expect(wishHeartCount(desireLevel)).toBe(hearts);
    });
});
