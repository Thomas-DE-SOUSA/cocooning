import { createGiftIdeaFormSchema } from './gift-idea-form.zod';

const schema = createGiftIdeaFormSchema((key) => `t:${key}`);
const A_SCARF = {
    title: ' Écharpe ',
    price: '45',
    size: '',
    shoeSize: '',
    color: 'Rouge',
    link: '',
    note: '',
};

describe('Feature: the gift idea typed in the form (R14)', () => {
    it('reads the card of a wish, « Très envie » by default, without label', () => {
        expect(schema.parse({ ...A_SCARF, labelId: 'label-1' })).toEqual({
            title: 'Écharpe',
            price: 4500,
            size: null,
            shoeSize: null,
            color: 'Rouge',
            link: null,
            note: null,
            desireLevel: 'MEDIUM',
        });
    });

    it('refuses what a wish refuses, with the same translated message', () => {
        const result = schema.safeParse({ ...A_SCARF, title: ' ', price: 'x' });
        expect(
            result.success
                ? []
                : result.error.issues.map(({ message }) => message),
        ).toEqual([
            't:form.title.errors.required',
            't:form.price.errors.invalid',
        ]);
    });
});
