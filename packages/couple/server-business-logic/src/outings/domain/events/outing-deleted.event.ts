import { DomainEventBase } from '@cocooning/shared-kernel/domain';
import {
    type OutingFactData,
    type OutingsEventParams,
    toOutingsDomainEventParams,
} from './outings-event-params';

export class OutingDeletedEvent extends DomainEventBase<OutingFactData> {
    static readonly EVENT_NAME = 'outings.outing.deleted' as const;

    constructor(params: OutingsEventParams<OutingFactData>) {
        super(
            toOutingsDomainEventParams(OutingDeletedEvent.EVENT_NAME, params),
        );
    }
}
