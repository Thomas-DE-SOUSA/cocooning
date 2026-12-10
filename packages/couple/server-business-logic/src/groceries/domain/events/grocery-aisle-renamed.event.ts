import { DomainEventBase } from '@cocooning/shared-kernel/domain';
import {
    type GroceryFactData,
    type GroceriesEventParams,
    toGroceriesDomainEventParams,
} from './groceries-event-params';

// R8
export class GroceryAisleRenamedEvent extends DomainEventBase<GroceryFactData> {
    static readonly EVENT_NAME = 'groceries.grocery-aisle.renamed' as const;

    constructor(params: GroceriesEventParams<GroceryFactData>) {
        super(
            toGroceriesDomainEventParams(
                GroceryAisleRenamedEvent.EVENT_NAME,
                params,
            ),
        );
    }
}
