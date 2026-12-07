import { DomainEventBase } from '@cocooning/shared-kernel/domain';
import {
    type OutingsEventParams,
    toOutingsDomainEventParams,
} from './outings-event-params';

export class OutingEditedEvent extends DomainEventBase<null> {
    static readonly EVENT_NAME = 'outings.outing.edited' as const;

    constructor(params: OutingsEventParams<null>) {
        super(toOutingsDomainEventParams(OutingEditedEvent.EVENT_NAME, params));
    }
}
