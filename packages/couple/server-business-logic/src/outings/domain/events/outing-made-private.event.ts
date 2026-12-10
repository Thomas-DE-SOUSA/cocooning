import { DomainEventBase } from '@cocooning/shared-kernel/domain';
import {
    type OutingFactData,
    type OutingsEventParams,
    toOutingsDomainEventParams,
} from './outings-event-params';

export class OutingMadePrivateEvent extends DomainEventBase<OutingFactData> {
    static readonly EVENT_NAME = 'outings.outing.made-private' as const;

    constructor(params: OutingsEventParams<OutingFactData>) {
        super(
            toOutingsDomainEventParams(
                OutingMadePrivateEvent.EVENT_NAME,
                params,
            ),
        );
    }
}
