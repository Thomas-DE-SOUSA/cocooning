import { DomainEventBase } from '@cocooning/shared-kernel/domain';
import {
    type OutingsEventParams,
    toOutingsDomainEventParams,
} from './outings-event-params';

export class OutingDeletedEvent extends DomainEventBase<null> {
    static readonly EVENT_NAME = 'outings.outing.deleted' as const;

    constructor(params: OutingsEventParams<null>) {
        super(
            toOutingsDomainEventParams(OutingDeletedEvent.EVENT_NAME, params),
        );
    }
}
