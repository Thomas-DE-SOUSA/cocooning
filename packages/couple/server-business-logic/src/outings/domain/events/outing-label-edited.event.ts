import type { LabelColor } from '@cocooning/couple-shared-kernel/enums';
import { DomainEventBase } from '@cocooning/shared-kernel/domain';
import {
    type OutingsEventParams,
    toOutingsDomainEventParams,
} from './outings-event-params';

export type OutingLabelEditedData = {
    readonly color: LabelColor;
};

export class OutingLabelEditedEvent extends DomainEventBase<OutingLabelEditedData> {
    static readonly EVENT_NAME = 'outings.outing-label.edited' as const;

    constructor(params: OutingsEventParams<OutingLabelEditedData>) {
        super(
            toOutingsDomainEventParams(
                OutingLabelEditedEvent.EVENT_NAME,
                params,
            ),
        );
    }
}
