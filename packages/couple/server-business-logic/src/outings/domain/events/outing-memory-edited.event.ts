import { DomainEventBase } from '@cocooning/shared-kernel/domain';
import {
    type OutingMemoryFactData,
    type OutingsEventParams,
    toOutingsDomainEventParams,
} from './outings-event-params';

export class OutingMemoryEditedEvent extends DomainEventBase<OutingMemoryFactData> {
    static readonly EVENT_NAME = 'outings.outing.memory-edited' as const;

    constructor(params: OutingsEventParams<OutingMemoryFactData>) {
        super(
            toOutingsDomainEventParams(
                OutingMemoryEditedEvent.EVENT_NAME,
                params,
            ),
        );
    }
}
