import type { OutingVisibility } from '@cocooning/couple-shared-kernel/enums';
import { DomainEventBase } from '@cocooning/shared-kernel/domain';
import {
    type OutingsEventParams,
    toOutingsDomainEventParams,
} from './outings-event-params';

export type OutingCreatedData = {
    readonly ownerId: string;
    readonly visibility: OutingVisibility;
};

// The name, the address and every detail belong to the couple: no event carries them (core.md rule 33).
export class OutingCreatedEvent extends DomainEventBase<OutingCreatedData> {
    static readonly EVENT_NAME = 'outings.outing.created' as const;

    constructor(params: OutingsEventParams<OutingCreatedData>) {
        super(
            toOutingsDomainEventParams(OutingCreatedEvent.EVENT_NAME, params),
        );
    }
}
