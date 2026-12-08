import { Uuid } from '@cocooning/shared-kernel/domain';

export class CalendarTaskId extends Uuid {
    static generate(): CalendarTaskId {
        return new CalendarTaskId(Uuid.generateValue());
    }

    static from(value: string): CalendarTaskId {
        return new CalendarTaskId(value);
    }
}
