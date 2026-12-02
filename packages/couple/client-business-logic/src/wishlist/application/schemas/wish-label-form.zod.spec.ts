import { WISH_LABEL_NAME_MAX_LENGTH } from '@cocooning/couple-shared-kernel/limits';
import { createWishLabelFormSchema } from './wish-label-form.zod';

const schema = createWishLabelFormSchema((key) => `t:${key}`);
const CLOTHES = { name: 'Vêtements', color: 'SAGE' };

const issuesOf = (change: Record<string, unknown>) => {
    const result = schema.safeParse({ ...CLOTHES, ...change });
    return result.success
        ? []
        : result.error.issues.map(({ path, message }) => [
              path.join('.'),
              message,
          ]);
};

describe('Feature: the wish label typed in the Envies section (R6)', () => {
    it('trims the name and keeps the colour', () => {
        expect(schema.parse({ ...CLOTHES, name: ' Vêtements ' })).toEqual(
            CLOTHES,
        );
    });

    it('accepts the longest name', () => {
        expect(
            issuesOf({ name: 'a'.repeat(WISH_LABEL_NAME_MAX_LENGTH) }),
        ).toEqual([]);
    });

    it.each([
        ['an empty name', { name: '  ' }, 'name', 'labelName.errors.required'],
        [
            'a name too long',
            { name: 'a'.repeat(WISH_LABEL_NAME_MAX_LENGTH + 1) },
            'name',
            'labelName.errors.tooLong',
        ],
        ['no colour', { color: '' }, 'color', 'labelColor.errors.required'],
        [
            'a colour outside the palette',
            { color: 'RED' },
            'color',
            'labelColor.errors.required',
        ],
    ])(
        'refuses %s with its translated message (decision 0031)',
        (_label, change, path, key) => {
            expect(issuesOf(change)).toEqual([[path, `t:form.${key}`]]);
        },
    );
});
