import { DomainEventBase } from '@cocooning/shared-kernel/domain';
import {
    type OutingsEventParams,
    toOutingsDomainEventParams,
} from './outings-event-params';

export class OutingLabelDeletedEvent extends DomainEventBase<null> {
    static readonly EVENT_NAME = 'outings.outing-label.deleted' as const;

    constructor(params: OutingsEventParams<null>) {
        super(
            toOutingsDomainEventParams(
                OutingLabelDeletedEvent.EVENT_NAME,
                params,
            ),
        );
    }
}
