import { DomainEventBase } from '@cocooning/shared-kernel/domain';
import {
    type OutingFactData,
    type OutingsEventParams,
    toOutingsDomainEventParams,
} from './outings-event-params';

export class OutingRevisitedEvent extends DomainEventBase<OutingFactData> {
    static readonly EVENT_NAME = 'outings.outing.revisited' as const;

    constructor(params: OutingsEventParams<OutingFactData>) {
        super(
            toOutingsDomainEventParams(OutingRevisitedEvent.EVENT_NAME, params),
        );
    }
}
