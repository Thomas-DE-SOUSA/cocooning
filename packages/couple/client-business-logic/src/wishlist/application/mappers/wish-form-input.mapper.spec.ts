import { A_PARTNER_WISH, A_WISH } from '../../../testing/wishlist-fixtures';
import { createWishFormSchema } from '../schemas/wish-form.zod';
import { toWishFormInput } from './wish-form-input.mapper';
import { toWishDetailsRequest } from './wish-request.mapper';

const schema = createWishFormSchema((key) => key);

describe('Feature: a wish written back in its form for an edit (R5)', () => {
    it('writes the price in euros and an absent detail as an empty input', () => {
        expect(toWishFormInput(A_WISH)).toEqual({
            title: 'Pull en laine',
            price: '59,90',
            size: 'M',
            shoeSize: '',
            color: 'Bleu',
            link: 'https://shop.example/pull',
            note: '',
            desireLevel: 'HIGH',
            labelId: A_WISH.labelId,
        });
    });

    it.each([A_WISH, A_PARTNER_WISH])(
        'gives back the same details once validated ($title)',
        (wish) => {
            const form = schema.parse(toWishFormInput(wish));
            expect(toWishDetailsRequest(form)).toEqual({
                title: wish.title,
                priceCents: wish.priceCents,
                size: wish.size,
                shoeSize: wish.shoeSize,
                color: wish.color,
                link: wish.link,
                note: wish.note,
                desireLevel: wish.desireLevel,
                labelId: wish.labelId,
            });
        },
    );
});
