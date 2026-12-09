import type { GroceryRefusal } from '@cocooning/couple-client-business-logic/groceries';
import type { GroceryListResponse } from '@cocooning/couple-contract/groceries';
import type { GroceryListKind } from '@cocooning/couple-shared-kernel/enums';
import type { Result } from '@cocooning/shared-kernel/utils';
import { runServerAction } from '@/shared/application/server-action/run-server-action';
import { GroceryListGateway } from '../ports/grocery-list.gateway';
import { GROCERIES_UNREACHABLE } from './groceries-unreachable';

type Toggle = (
    kind: GroceryListKind,
    productId: string,
) => Promise<Result<null, GroceryRefusal>>;

export type GroceryListActions = {
    readonly read: (
        kind: GroceryListKind,
    ) => Promise<Result<GroceryListResponse, GroceryRefusal>>;
    readonly markMissing: Toggle;
    readonly unmarkMissing: Toggle;
};

// Each action validates its input again (core-frontend.md rule 14).
export class ServerActionGroceryListGateway extends GroceryListGateway {
    constructor(private readonly actions: GroceryListActions) {
        super();
    }

    override read(kind: GroceryListKind) {
        return runServerAction(
            () => this.actions.read(kind),
            GROCERIES_UNREACHABLE,
        );
    }

    override markMissing(kind: GroceryListKind, productId: string) {
        return runServerAction(
            () => this.actions.markMissing(kind, productId),
            GROCERIES_UNREACHABLE,
        );
    }

    override unmarkMissing(kind: GroceryListKind, productId: string) {
        return runServerAction(
            () => this.actions.unmarkMissing(kind, productId),
            GROCERIES_UNREACHABLE,
        );
    }
}
