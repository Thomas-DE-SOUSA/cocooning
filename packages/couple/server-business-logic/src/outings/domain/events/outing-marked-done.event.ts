import { DomainEventBase } from '@cocooning/shared-kernel/domain';
import {
    type OutingMemoryFactData,
    type OutingsEventParams,
    toOutingsDomainEventParams,
} from './outings-event-params';

// R12, R13: the date is done, and shared from now on.
export class OutingMarkedDoneEvent extends DomainEventBase<OutingMemoryFactData> {
    static readonly EVENT_NAME = 'outings.outing.marked-done' as const;

    constructor(params: OutingsEventParams<OutingMemoryFactData>) {
        super(
            toOutingsDomainEventParams(
                OutingMarkedDoneEvent.EVENT_NAME,
                params,
            ),
        );
    }
}
