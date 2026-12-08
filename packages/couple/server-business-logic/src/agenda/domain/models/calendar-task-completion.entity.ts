import { Entity } from '@cocooning/shared-kernel/domain';

type CalendarTaskCompletionProps = {
    readonly scheduledOn: string;
    readonly doneOn: string;
    readonly doneBy: string;
    readonly recordedAt: Date;
};

export type CalendarTaskCompletionSnapshot = {
    readonly scheduledOn: string;
    readonly doneOn: string;
    readonly doneBy: string;
    readonly recordedAt: string;
};

// R17: one occurrence done, known by the day it fell; who checked it and when. It lives and dies with its task.
export class CalendarTaskCompletion extends Entity {
    private constructor(private readonly props: CalendarTaskCompletionProps) {
        super();
        Object.freeze(this);
    }

    static record(
        scheduledOn: string,
        doneOn: string,
        doneBy: string,
        now: Date,
    ): CalendarTaskCompletion {
        return new CalendarTaskCompletion({
            scheduledOn,
            doneOn,
            doneBy,
            recordedAt: now,
        });
    }

    static fromSnapshot(
        snapshot: CalendarTaskCompletionSnapshot,
    ): CalendarTaskCompletion {
        return new CalendarTaskCompletion({
            ...snapshot,
            recordedAt: new Date(snapshot.recordedAt),
        });
    }

    get scheduledOn(): string {
        return this.props.scheduledOn;
    }

    toSnapshot(): CalendarTaskCompletionSnapshot {
        return {
            scheduledOn: this.props.scheduledOn,
            doneOn: this.props.doneOn,
            doneBy: this.props.doneBy,
            recordedAt: this.props.recordedAt.toISOString(),
        };
    }
}
