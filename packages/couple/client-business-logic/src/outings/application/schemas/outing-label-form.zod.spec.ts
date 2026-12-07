import { OUTING_LABEL_NAME_MAX_LENGTH } from '@cocooning/couple-shared-kernel/limits';
import { createOutingLabelFormSchema } from './outing-label-form.zod';

const schema = createOutingLabelFormSchema((key) => `t:${key}`);
const CONCERT = { name: 'Concert', color: 'PLUM' };

const issuesOf = (change: Record<string, unknown>) => {
    const result = schema.safeParse({ ...CONCERT, ...change });
    return result.success
        ? []
        : result.error.issues.map(({ path, message }) => [
              path.join('.'),
              message,
          ]);
};

describe('Feature: the date label typed in « + Nouvelle » (R7)', () => {
    it('trims the name and keeps the colour', () => {
        expect(schema.parse({ ...CONCERT, name: ' Concert ' })).toEqual(
            CONCERT,
        );
    });

    it('accepts the longest name', () => {
        expect(
            issuesOf({ name: 'a'.repeat(OUTING_LABEL_NAME_MAX_LENGTH) }),
        ).toEqual([]);
    });

    it.each([
        ['an empty name', { name: '  ' }, 'name', 'labelName.errors.required'],
        [
            'a name too long',
            { name: 'a'.repeat(OUTING_LABEL_NAME_MAX_LENGTH + 1) },
            'name',
            'labelName.errors.tooLong',
        ],
        ['no colour', { color: '' }, 'color', 'labelColor.errors.required'],
    ])(
        'refuses %s with its translated message (decision 0031)',
        (_label, change, path, key) => {
            expect(issuesOf(change)).toEqual([[path, `t:form.${key}`]]);
        },
    );
});
