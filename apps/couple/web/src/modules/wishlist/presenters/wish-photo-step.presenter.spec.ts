import {
    type WishPhotoChoice,
    WishPhotoChoiceEnum,
} from '../view-models/wish-sheet.view-model';
import { presentWishPhotoStep } from './wish-photo-step.presenter';

const CHOICES = {
    none: { kind: WishPhotoChoiceEnum.NONE },
    current: { kind: WishPhotoChoiceEnum.CURRENT, src: '/api/wishes/w/photo' },
    file: {
        kind: WishPhotoChoiceEnum.FILE,
        file: new File([], 'pull.jpg'),
        previewUrl: 'blob:1',
    },
    link: {
        kind: WishPhotoChoiceEnum.LINK,
        imageUrl: 'https://shop.example/a.jpg',
    },
} satisfies Record<string, WishPhotoChoice>;

describe('Feature: what the sheet does with the photo once the wish is saved (R2, R3)', () => {
    it.each([
        ['no photo, none chosen', false, 'none', 'KEEP'],
        ['its photo, kept', true, 'current', 'KEEP'],
        ['a photo picked on the phone', false, 'file', 'UPLOAD'],
        ['the image « Remplir » found', true, 'link', 'FROM_LINK'],
        ['its photo, taken off', true, 'none', 'REMOVE'],
    ] as const)('%s gives %s', (_label, hadPhoto, choice, step) => {
        expect(presentWishPhotoStep(hadPhoto, CHOICES[choice])).toBe(step);
    });
});
