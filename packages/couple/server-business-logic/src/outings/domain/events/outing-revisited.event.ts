import { DomainEventBase } from '@cocooning/shared-kernel/domain';
import {
    type OutingsEventParams,
    toOutingsDomainEventParams,
} from './outings-event-params';

export class OutingRevisitedEvent extends DomainEventBase<null> {
    static readonly EVENT_NAME = 'outings.outing.revisited' as const;

    constructor(params: OutingsEventParams<null>) {
        super(
            toOutingsDomainEventParams(OutingRevisitedEvent.EVENT_NAME, params),
        );
    }
}
