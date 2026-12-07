import { violatedUniqueConstraint } from '@cocooning/couple-prisma/errors';
import {
    type OutingsExceptionCode,
    OutingsExceptionCodeEnum,
} from '@cocooning/couple-contract/outings';
import { OutingsException } from '@cocooning/couple-server-business-logic/outings';

// Two saves read the same version: the second outbox row collides on (aggregate_id, version).
const EVENT_VERSION_CONSTRAINT = 'outing_event_aggregate_id_version_key';

export type OutingsConflicts = ReadonlyMap<string, OutingsExceptionCode>;

// A stale save of a row deleted in between finds no live row and collides on the primary key when it creates it again.
export const OUTING_CONFLICTS: OutingsConflicts = new Map([
    [
        EVENT_VERSION_CONSTRAINT,
        OutingsExceptionCodeEnum.OUTING_VERSION_CONFLICT,
    ],
    ['outing_pkey', OutingsExceptionCodeEnum.OUTING_VERSION_CONFLICT],
]);

// R8: a second live Restaurant of the couple, two starter sets at the same time, written by hand in the migration.
export const OUTING_LABEL_CONFLICTS: OutingsConflicts = new Map([
    [
        EVENT_VERSION_CONSTRAINT,
        OutingsExceptionCodeEnum.OUTING_LABEL_VERSION_CONFLICT,
    ],
    [
        'outing_label_pkey',
        OutingsExceptionCodeEnum.OUTING_LABEL_VERSION_CONFLICT,
    ],
    [
        'outing_label_couple_id_restaurant_key',
        OutingsExceptionCodeEnum.OUTING_LABEL_VERSION_CONFLICT,
    ],
]);

export const outingsConflict = (code: OutingsExceptionCode) =>
    new OutingsException({ code, message: 'Changed since it was read' });

export function toOutingsConflict(
    error: unknown,
    conflicts: OutingsConflicts,
): OutingsException | null {
    const constraint = violatedUniqueConstraint(error);
    const code =
        constraint === null ? null : (conflicts.get(constraint) ?? null);
    return code === null ? null : outingsConflict(code);
}
