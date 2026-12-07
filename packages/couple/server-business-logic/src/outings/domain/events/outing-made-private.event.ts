import { DomainEventBase } from '@cocooning/shared-kernel/domain';
import {
    type OutingsEventParams,
    toOutingsDomainEventParams,
} from './outings-event-params';

export class OutingMadePrivateEvent extends DomainEventBase<null> {
    static readonly EVENT_NAME = 'outings.outing.made-private' as const;

    constructor(params: OutingsEventParams<null>) {
        super(
            toOutingsDomainEventParams(
                OutingMadePrivateEvent.EVENT_NAME,
                params,
            ),
        );
    }
}
