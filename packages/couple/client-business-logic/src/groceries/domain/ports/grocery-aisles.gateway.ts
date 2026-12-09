import type {
    CreateGroceryAisleRequest,
    GroceryAisleListResponse,
    GroceryAisleResponse,
    RenameGroceryAisleRequest,
    ReorderGroceryAislesRequest,
} from '@cocooning/couple-contract/groceries';
import type { Result } from '@cocooning/shared-kernel/utils';
import type { GroceryRefusal } from '../models/grocery-refusal';

// The aisles of the couple, in the order of the shop (R8, R9).
export abstract class GroceryAislesGateway {
    abstract createStarter(): Promise<
        Result<GroceryAisleListResponse, GroceryRefusal>
    >;
    abstract create(
        request: CreateGroceryAisleRequest,
    ): Promise<Result<GroceryAisleResponse, GroceryRefusal>>;
    abstract rename(
        aisleId: string,
        request: RenameGroceryAisleRequest,
    ): Promise<Result<GroceryAisleResponse, GroceryRefusal>>;
    abstract reorder(
        request: ReorderGroceryAislesRequest,
    ): Promise<Result<GroceryAisleListResponse, GroceryRefusal>>;
    abstract delete(aisleId: string): Promise<Result<null, GroceryRefusal>>;
}
