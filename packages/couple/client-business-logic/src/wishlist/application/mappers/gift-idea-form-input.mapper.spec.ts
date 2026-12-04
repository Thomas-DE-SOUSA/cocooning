import {
    A_GIFT_IDEA,
    A_PLANNED_GIFT_IDEA,
} from '../../../testing/gift-ideas-fixtures';
import { createGiftIdeaFormSchema } from '../schemas/gift-idea-form.zod';
import { toGiftIdeaFormInput } from './gift-idea-form-input.mapper';
import { toGiftIdeaDetailsRequest } from './gift-idea-request.mapper';

const schema = createGiftIdeaFormSchema((key) => key);

describe('Feature: a gift idea written back in its form for an edit (R16)', () => {
    it('writes the price in euros and an absent detail as an empty input', () => {
        expect(toGiftIdeaFormInput(A_GIFT_IDEA)).toEqual({
            title: 'Écharpe en cachemire',
            price: '89',
            size: '',
            shoeSize: '',
            color: 'Rouge',
            link: 'https://shop.example/echarpe',
            note: '',
            desireLevel: 'HIGH',
        });
    });

    it.each([A_GIFT_IDEA, A_PLANNED_GIFT_IDEA])(
        'gives back the same card once validated ($title)',
        (giftIdea) => {
            const form = schema.parse(toGiftIdeaFormInput(giftIdea));
            expect(toGiftIdeaDetailsRequest(form)).toEqual({
                title: giftIdea.title,
                priceCents: giftIdea.priceCents,
                size: giftIdea.size,
                shoeSize: giftIdea.shoeSize,
                color: giftIdea.color,
                link: giftIdea.link,
                note: giftIdea.note,
                desireLevel: giftIdea.desireLevel,
            });
        },
    );
});
