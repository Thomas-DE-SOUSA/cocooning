import {
    GROCERY_AISLE_NAME_MAX_LENGTH,
    GROCERY_PRODUCT_NAME_MAX_LENGTH,
} from '@cocooning/couple-shared-kernel/limits';
import type { z } from 'zod';
import { createGroceryAisleFormSchema } from './grocery-aisle-form.zod';
import { createGroceryProductFormSchema } from './grocery-product-form.zod';
import { createNewGroceryProductFormSchema } from './new-grocery-product-form.zod';

const t = (key: string) => `t:${key}`;
const AISLE_ID = '01936b2e-7c4a-7000-8000-000000000c01';
const PRODUCT = { name: 'Lait de coco', aisleId: AISLE_ID };

const issuesOf = (schema: z.ZodType, value: unknown) => {
    const result = schema.safeParse(value);
    return result.success
        ? []
        : result.error.issues.map(({ path, message }) => [
              path.join('.'),
              message,
          ]);
};

describe('Feature: the product typed in « Nouveau produit » or edited (R6, R7)', () => {
    it('trims the name, keeps the aisle and « Il manque »', () => {
        expect(
            createNewGroceryProductFormSchema(t).parse({
                ...PRODUCT,
                name: ' Lait de coco ',
                missing: true,
            }),
        ).toEqual({ ...PRODUCT, missing: true });
        expect(createGroceryProductFormSchema(t).parse(PRODUCT)).toEqual(
            PRODUCT,
        );
    });

    it('accepts the longest name', () => {
        const name = 'a'.repeat(GROCERY_PRODUCT_NAME_MAX_LENGTH);
        expect(
            issuesOf(createGroceryProductFormSchema(t), { ...PRODUCT, name }),
        ).toEqual([]);
    });

    it.each([
        [
            'an empty name',
            { name: '  ' },
            'name',
            'productName.errors.required',
        ],
        [
            'a name too long',
            { name: 'a'.repeat(GROCERY_PRODUCT_NAME_MAX_LENGTH + 1) },
            'name',
            'productName.errors.tooLong',
        ],
        ['no aisle', { aisleId: '' }, 'aisleId', 'aisle.errors.required'],
    ])(
        'refuses %s with its translated message (decision 0031)',
        (_label, change, path, key) => {
            expect(
                issuesOf(createGroceryProductFormSchema(t), {
                    ...PRODUCT,
                    ...change,
                }),
            ).toEqual([[path, `t:form.${key}`]]);
        },
    );
});

describe('Feature: the aisle typed to create or rename it (R8)', () => {
    const schema = createGroceryAisleFormSchema(t);

    it('trims the name and accepts the longest one', () => {
        expect(schema.parse({ name: ' Conserves ' })).toEqual({
            name: 'Conserves',
        });
        const name = 'a'.repeat(GROCERY_AISLE_NAME_MAX_LENGTH);
        expect(issuesOf(schema, { name })).toEqual([]);
    });

    it.each([
        ['an empty name', ' ', 'aisleName.errors.required'],
        [
            'a name too long',
            'a'.repeat(GROCERY_AISLE_NAME_MAX_LENGTH + 1),
            'aisleName.errors.tooLong',
        ],
    ])('refuses %s', (_label, name, key) => {
        expect(issuesOf(schema, { name })).toEqual([['name', `t:form.${key}`]]);
    });
});
