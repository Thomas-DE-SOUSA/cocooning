import type {
    CreateGroceryAisleRequest,
    GroceryAisleListResponse,
    GroceryAisleResponse,
    RenameGroceryAisleRequest,
    ReorderGroceryAislesRequest,
} from '@cocooning/couple-contract/groceries';
import { fail, ok, type Result } from '@cocooning/shared-kernel/utils';
import type { GroceryRefusal } from '../groceries/domain/models/grocery-refusal';
import { GroceryAislesGateway } from '../groceries/domain/ports/grocery-aisles.gateway';
import {
    A_GROCERY_AISLE_LIST,
    A_HYGIENE_GROCERY_AISLE,
} from './groceries-fixtures';

export type GroceryAislesGatewayCall =
    | { readonly operation: 'createStarter' }
    | {
          readonly operation: 'create';
          readonly request: CreateGroceryAisleRequest;
      }
    | {
          readonly operation: 'rename';
          readonly aisleId: string;
          readonly request: RenameGroceryAisleRequest;
      }
    | {
          readonly operation: 'reorder';
          readonly request: ReorderGroceryAislesRequest;
      }
    | { readonly operation: 'delete'; readonly aisleId: string };

// The aisles of the couple and one aisle, changed by the request, answer every call, or one refusal does.
export class FakeGroceryAislesGateway extends GroceryAislesGateway {
    readonly calls: GroceryAislesGatewayCall[] = [];
    private refusal: GroceryRefusal | null = null;

    givenRefusal(refusal: GroceryRefusal): void {
        this.refusal = refusal;
    }

    override createStarter(): Promise<
        Result<GroceryAisleListResponse, GroceryRefusal>
    > {
        return this.respond(
            { operation: 'createStarter' },
            A_GROCERY_AISLE_LIST,
        );
    }

    override create(
        request: CreateGroceryAisleRequest,
    ): Promise<Result<GroceryAisleResponse, GroceryRefusal>> {
        return this.respond(
            { operation: 'create', request },
            { ...A_HYGIENE_GROCERY_AISLE, ...request },
        );
    }

    override rename(
        aisleId: string,
        request: RenameGroceryAisleRequest,
    ): Promise<Result<GroceryAisleResponse, GroceryRefusal>> {
        return this.respond(
            { operation: 'rename', aisleId, request },
            { ...A_HYGIENE_GROCERY_AISLE, aisleId, ...request },
        );
    }

    override reorder(
        request: ReorderGroceryAislesRequest,
    ): Promise<Result<GroceryAisleListResponse, GroceryRefusal>> {
        return this.respond(
            { operation: 'reorder', request },
            A_GROCERY_AISLE_LIST,
        );
    }

    override delete(aisleId: string): Promise<Result<null, GroceryRefusal>> {
        return this.respond({ operation: 'delete', aisleId }, null);
    }

    private respond<T>(
        call: GroceryAislesGatewayCall,
        value: T,
    ): Promise<Result<T, GroceryRefusal>> {
        this.calls.push(call);
        return Promise.resolve(
            this.refusal === null ? ok(value) : fail(this.refusal),
        );
    }
}
