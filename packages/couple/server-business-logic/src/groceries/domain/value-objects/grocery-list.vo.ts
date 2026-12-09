import {
    type GroceryListKind,
    GroceryListKindEnum,
} from '@cocooning/couple-shared-kernel/enums';
import {
    type ExecutionContext,
    ValueObject,
} from '@cocooning/shared-kernel/domain';

type GroceryListProps = {
    readonly kind: GroceryListKind;
    readonly partnerId: string | null;
};

// R1: « Chez nous » belongs to the couple; « Chez moi » is always the list of who asks, so the other partner's has
// no way in. The three lists are fixed, never stored (decision 0078).
export class GroceryList extends ValueObject<GroceryListProps> {
    private constructor(props: GroceryListProps) {
        super(props);
        Object.freeze(this);
    }

    static of(kind: GroceryListKind, context: ExecutionContext): GroceryList {
        return kind === GroceryListKindEnum.HOME
            ? GroceryList.home()
            : GroceryList.mineOf(context.userId);
    }

    // R6: the list a new product is missing in right away, or none.
    static listedIn(
        kind: GroceryListKind | null,
        context: ExecutionContext,
    ): ReadonlyArray<GroceryList> {
        return kind === null ? [] : [GroceryList.of(kind, context)];
    }

    static home(): GroceryList {
        return new GroceryList({
            kind: GroceryListKindEnum.HOME,
            partnerId: null,
        });
    }

    static mineOf(partnerId: string): GroceryList {
        return new GroceryList({ kind: GroceryListKindEnum.MINE, partnerId });
    }

    get kind(): GroceryListKind {
        return this.props.kind;
    }

    // The partner of a « Chez moi », null for « Chez nous ».
    get partnerId(): string | null {
        return this.props.partnerId;
    }
}
