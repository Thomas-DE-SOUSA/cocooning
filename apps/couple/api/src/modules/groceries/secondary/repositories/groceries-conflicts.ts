import {
    violatedForeignKey,
    violatedUniqueConstraint,
} from '@cocooning/couple-prisma/errors';
import {
    type GroceriesExceptionCode,
    GroceriesExceptionCodeEnum as Codes,
} from '@cocooning/couple-contract/groceries';
import { GroceriesException } from '@cocooning/couple-server-business-logic/groceries';

export type GroceriesConflicts = ReadonlyMap<string, GroceriesExceptionCode>;

// Two writes of one aggregate read the same last event: the second outbox row collides on (aggregate_id, version).
const GROCERY_EVENT_VERSION_KEY = 'grocery_event_aggregate_id_version_key';

// A stale save of a row deleted in between finds no row and collides on the primary key when it creates it again.
export const GROCERY_AISLE_CONFLICTS: GroceriesConflicts = new Map([
    ['grocery_aisle_pkey', Codes.GROCERY_AISLE_VERSION_CONFLICT],
    [GROCERY_EVENT_VERSION_KEY, Codes.GROCERY_AISLE_VERSION_CONFLICT],
]);

// R8: the RESTRICT key refuses to delete an aisle a product entered meanwhile.
export const GROCERY_AISLE_DELETE_CONFLICTS: GroceriesConflicts = new Map([
    ['grocery_product_aisle_id_fkey', Codes.GROCERY_AISLE_NOT_EMPTY],
    [GROCERY_EVENT_VERSION_KEY, Codes.GROCERY_AISLE_VERSION_CONFLICT],
]);

// R6: the reduced name taken meanwhile; the aisle deleted meanwhile (the RESTRICT key).
export const GROCERY_PRODUCT_CONFLICTS: GroceriesConflicts = new Map([
    ['grocery_product_pkey', Codes.GROCERY_PRODUCT_VERSION_CONFLICT],
    [
        'grocery_product_couple_id_normalized_name_key',
        Codes.GROCERY_PRODUCT_NAME_TAKEN,
    ],
    ['grocery_product_aisle_id_fkey', Codes.GROCERY_AISLE_NOT_FOUND],
    [GROCERY_EVENT_VERSION_KEY, Codes.GROCERY_PRODUCT_VERSION_CONFLICT],
]);

// R2: a product deleted while a partner marks it missing.
export const GROCERY_MISSING_PRODUCT_CONFLICTS: GroceriesConflicts = new Map([
    [
        'grocery_missing_product_product_id_fkey',
        Codes.GROCERY_PRODUCT_NOT_FOUND,
    ],
    [GROCERY_EVENT_VERSION_KEY, Codes.GROCERY_PRODUCT_VERSION_CONFLICT],
]);

export const groceriesConflict = (code: GroceriesExceptionCode) =>
    new GroceriesException({ code, message: 'Changed since it was read' });

export function toGroceriesConflict(
    error: unknown,
    conflicts: GroceriesConflicts,
): GroceriesException | null {
    const constraint =
        violatedUniqueConstraint(error) ?? violatedForeignKey(error);
    const code =
        constraint === null ? null : (conflicts.get(constraint) ?? null);
    return code === null ? null : groceriesConflict(code);
}
