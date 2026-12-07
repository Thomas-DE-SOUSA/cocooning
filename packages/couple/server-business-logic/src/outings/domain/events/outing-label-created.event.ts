import type {
    LabelColor,
    OutingLabelKind,
} from '@cocooning/couple-shared-kernel/enums';
import { DomainEventBase } from '@cocooning/shared-kernel/domain';
import {
    type OutingsEventParams,
    toOutingsDomainEventParams,
} from './outings-event-params';

export type OutingLabelCreatedData = {
    readonly ownerId: string;
    readonly color: LabelColor;
    readonly kind: OutingLabelKind;
};

// The name belongs to the couple: no event carries it (core.md rule 33).
export class OutingLabelCreatedEvent extends DomainEventBase<OutingLabelCreatedData> {
    static readonly EVENT_NAME = 'outings.outing-label.created' as const;

    constructor(params: OutingsEventParams<OutingLabelCreatedData>) {
        super(
            toOutingsDomainEventParams(
                OutingLabelCreatedEvent.EVENT_NAME,
                params,
            ),
        );
    }
}
