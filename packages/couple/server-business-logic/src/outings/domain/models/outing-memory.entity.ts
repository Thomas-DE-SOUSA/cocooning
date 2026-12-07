import { Entity } from '@cocooning/shared-kernel/domain';
import { OutingMemoryId } from '../value-objects/outing-memory-id.vo';

type OutingMemoryProps = {
    readonly id: OutingMemoryId;
    readonly day: string;
    readonly note: string | null;
    readonly recordedAt: Date;
};

export type OutingMemorySnapshot = {
    readonly id: string;
    readonly day: string;
    readonly note: string | null;
    readonly recordedAt: string;
};

// R12: one « On l'a fait », its day and its word; it lives and dies with its date.
export class OutingMemory extends Entity {
    private constructor(private readonly props: OutingMemoryProps) {
        super();
        Object.freeze(this);
    }

    static record(day: string, note: string | null, now: Date): OutingMemory {
        return new OutingMemory({
            id: OutingMemoryId.generate(),
            day,
            note,
            recordedAt: now,
        });
    }

    static fromSnapshot(snapshot: OutingMemorySnapshot): OutingMemory {
        return new OutingMemory({
            id: OutingMemoryId.from(snapshot.id),
            day: snapshot.day,
            note: snapshot.note,
            recordedAt: new Date(snapshot.recordedAt),
        });
    }

    is(outingMemoryId: string): boolean {
        return this.props.id.getValue() === outingMemoryId;
    }

    rewrite(day: string, note: string | null): OutingMemory {
        return new OutingMemory({ ...this.props, day, note });
    }

    toSnapshot(): OutingMemorySnapshot {
        return {
            id: this.props.id.getValue(),
            day: this.props.day,
            note: this.props.note,
            recordedAt: this.props.recordedAt.toISOString(),
        };
    }
}
