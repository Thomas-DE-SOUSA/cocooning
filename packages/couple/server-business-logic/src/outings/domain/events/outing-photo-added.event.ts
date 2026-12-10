import { DomainEventBase } from '@cocooning/shared-kernel/domain';
import {
    type OutingPhotoAddedData,
    type OutingsEventParams,
    toOutingsDomainEventParams,
} from './outings-event-params';

// R12 of messaging: a photo added to the date or to one of its memories; never its bytes (core.md rule 33).
export class OutingPhotoAddedEvent extends DomainEventBase<OutingPhotoAddedData> {
    static readonly EVENT_NAME = 'outings.outing.photo-added' as const;

    constructor(params: OutingsEventParams<OutingPhotoAddedData>) {
        super(
            toOutingsDomainEventParams(
                OutingPhotoAddedEvent.EVENT_NAME,
                params,
            ),
        );
    }
}
