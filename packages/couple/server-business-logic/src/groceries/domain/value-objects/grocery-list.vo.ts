import {
    type GroceryListKind,
    GroceryListKindEnum,
} from '@cocooning/couple-shared-kernel/enums';
import { ValueObject } from '@cocooning/shared-kernel/domain';
import type { GroceriesExecutionContext } from '../models/groceries-execution-context';

type GroceryListProps = {
    readonly partnerId: string;
};

// R1, decision 0087: a list is the home of one partner; both partners see and change it. The two lists are fixed,
// never stored: two lists are the same when they are the home of the same partner.
export class GroceryList extends ValueObject<GroceryListProps> {
    private constructor(props: GroceryListProps) {
        super(props);
        Object.freeze(this);
    }

    // « Chez moi » is the home of who asks, « Chez mon âme sœur » the home of the other partner.
    static of(
        kind: GroceryListKind,
        context: GroceriesExecutionContext,
    ): GroceryList {
        return GroceryList.homeOf(
            kind === GroceryListKindEnum.MINE
                ? context.userId
                : context.partnerId,
        );
    }

    // R6: the list a new product is missing in right away, or none.
    static listedIn(
        kind: GroceryListKind | null,
        context: GroceriesExecutionContext,
    ): ReadonlyArray<GroceryList> {
        return kind === null ? [] : [GroceryList.of(kind, context)];
    }

    static homeOf(partnerId: string): GroceryList {
        return new GroceryList({ partnerId });
    }

    // The partner whose home this list is.
    get partnerId(): string {
        return this.props.partnerId;
    }

    isHomeOf(userId: string): boolean {
        return this.props.partnerId === userId;
    }
}
