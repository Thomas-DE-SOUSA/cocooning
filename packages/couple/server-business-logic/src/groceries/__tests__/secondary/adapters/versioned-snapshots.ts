import type { GroceriesExceptionCode } from '@cocooning/couple-contract/groceries';
import { GroceriesException } from '../../../domain/exceptions/groceries.exception';

type Versioned = { readonly id: string; readonly version: number };

const FIRST_VERSION = 1;

// The optimistic version of a table, as the adapters keep it: a stale save or delete throws the given conflict.
export class VersionedSnapshots<T extends Versioned> {
    private snapshots: ReadonlyMap<string, T> = new Map();

    constructor(private readonly conflictCode: GroceriesExceptionCode) {}

    get all(): ReadonlyArray<T> {
        return [...this.snapshots.values()];
    }

    store(snapshot: T): void {
        const stored = this.snapshots.get(snapshot.id) ?? null;
        this.ensureCurrent(stored, snapshot);
        const version = stored === null ? FIRST_VERSION : stored.version + 1;
        this.snapshots = new Map([
            ...this.snapshots,
            [snapshot.id, structuredClone({ ...snapshot, version })],
        ]);
    }

    replace(snapshot: T): void {
        this.snapshots = new Map([
            ...this.snapshots,
            [snapshot.id, structuredClone(snapshot)],
        ]);
    }

    remove(snapshot: T): void {
        this.ensureCurrent(this.snapshots.get(snapshot.id) ?? null, snapshot);
        this.snapshots = new Map(
            [...this.snapshots].filter(([id]) => id !== snapshot.id),
        );
    }

    private ensureCurrent(stored: T | null, snapshot: T): void {
        if (stored === null || stored.version === snapshot.version) return;
        throw new GroceriesException({
            code: this.conflictCode,
            message: 'In-memory version conflict',
        });
    }
}
