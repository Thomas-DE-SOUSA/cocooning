import { DomainEventBase } from '@cocooning/shared-kernel/domain';
import {
    type OutingFactData,
    type OutingsEventParams,
    toOutingsDomainEventParams,
} from './outings-event-params';

export class OutingSharedEvent extends DomainEventBase<OutingFactData> {
    static readonly EVENT_NAME = 'outings.outing.shared' as const;

    constructor(params: OutingsEventParams<OutingFactData>) {
        super(toOutingsDomainEventParams(OutingSharedEvent.EVENT_NAME, params));
    }
}
