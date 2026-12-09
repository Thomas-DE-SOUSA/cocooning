import { violatedForeignKey } from './violated-foreign-key';

const prismaErrorWith = (cause: Record<string, unknown>) => ({
    code: 'P2003',
    meta: { driverAdapterError: { name: 'DriverAdapterError', cause } },
});

describe('Feature: identify a foreign key violation', () => {
    it.each([['ForeignKeyConstraintViolation'], ['RestrictViolation']])(
        'returns the constraint of a %s',
        (kind) => {
            const error = prismaErrorWith({
                kind,
                constraint: { index: 'grocery_product_aisle_id_fkey' },
            });
            expect(violatedForeignKey(error)).toBe(
                'grocery_product_aisle_id_fkey',
            );
        },
    );

    it.each([
        [
            'a unique violation',
            prismaErrorWith({
                kind: 'UniqueConstraintViolation',
                constraint: { index: 'a_key' },
            }),
        ],
        [
            'a cause without kind',
            prismaErrorWith({ constraint: { index: 'a_fkey' } }),
        ],
        ['an error that is not from Prisma', new Error('boom')],
    ])('returns null for %s', (_label, error) => {
        expect(violatedForeignKey(error)).toBeNull();
    });
});
