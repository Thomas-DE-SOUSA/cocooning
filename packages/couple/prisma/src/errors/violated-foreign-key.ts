import { driverAdapterCauseOf } from './driver-adapter-cause';

// Postgres answers 23503 to a row that names a missing parent and to a parent deleted under a RESTRICT key alike.
const FOREIGN_KEY_VIOLATION_KINDS: ReadonlySet<string> = new Set([
    'ForeignKeyConstraintViolation',
    'RestrictViolation',
]);

// The single place that reads a foreign key violation: adapters map the returned constraint name to their own domain
// exception, as violatedUniqueConstraint does for a unique key.
export function violatedForeignKey(error: unknown): string | null {
    const cause = driverAdapterCauseOf(error);
    if (cause === null || cause.kind === null) return null;
    if (!FOREIGN_KEY_VIOLATION_KINDS.has(cause.kind)) return null;
    return cause.constraintName;
}
