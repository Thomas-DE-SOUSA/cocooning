import { DomainEventBase } from '@cocooning/shared-kernel/domain';
import {
    type OutingFactData,
    type OutingsEventParams,
    toOutingsDomainEventParams,
} from './outings-event-params';

export class OutingEditedEvent extends DomainEventBase<OutingFactData> {
    static readonly EVENT_NAME = 'outings.outing.edited' as const;

    constructor(params: OutingsEventParams<OutingFactData>) {
        super(toOutingsDomainEventParams(OutingEditedEvent.EVENT_NAME, params));
    }
}
