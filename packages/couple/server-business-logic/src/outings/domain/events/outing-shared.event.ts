import { DomainEventBase } from '@cocooning/shared-kernel/domain';
import {
    type OutingsEventParams,
    toOutingsDomainEventParams,
} from './outings-event-params';

export class OutingSharedEvent extends DomainEventBase<null> {
    static readonly EVENT_NAME = 'outings.outing.shared' as const;

    constructor(params: OutingsEventParams<null>) {
        super(toOutingsDomainEventParams(OutingSharedEvent.EVENT_NAME, params));
    }
}
