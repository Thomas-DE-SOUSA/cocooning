import 'server-only';
import {
    type CreateGroceryAisleUseCase,
    createGroceryAisleFormSchema,
    type DeleteGroceryAisleUseCase,
    type GroceryRefusal,
    type RenameGroceryAisleUseCase,
    type ReorderGroceryAislesUseCase,
} from '@cocooning/couple-client-business-logic/groceries';
import type { Translator } from '@cocooning/couple-client-business-logic/shared';
import {
    type GroceryAisleListResponse,
    type GroceryAisleResponse,
    ReorderGroceryAislesRequestSchema,
} from '@cocooning/couple-contract/groceries';
import type { Result } from '@cocooning/shared-kernel/utils';
import { aisleIdOf, refuseInput } from './grocery-input';

type AisleResult = Promise<Result<GroceryAisleResponse, GroceryRefusal>>;

// R8: a new aisle, placed last.
export function createGroceryAisle(
    input: unknown,
    t: Translator,
    useCase: CreateGroceryAisleUseCase,
): AisleResult {
    const form = createGroceryAisleFormSchema(t).safeParse(input);
    if (!form.success) return refuseInput('Invalid grocery aisle form');
    return useCase.execute(form.data);
}

export function renameGroceryAisle(
    aisleIdInput: unknown,
    input: unknown,
    t: Translator,
    useCase: RenameGroceryAisleUseCase,
): AisleResult {
    const aisleId = aisleIdOf(aisleIdInput);
    const form = createGroceryAisleFormSchema(t).safeParse(input);
    if (aisleId === null || !form.success) {
        return refuseInput('Invalid grocery aisle form');
    }
    return useCase.execute(aisleId, form.data);
}

// R8: the whole order of the shop, every aisle once.
export function reorderGroceryAisles(
    aisleIdsInput: unknown,
    useCase: ReorderGroceryAislesUseCase,
): Promise<Result<GroceryAisleListResponse, GroceryRefusal>> {
    const request = ReorderGroceryAislesRequestSchema.safeParse({
        aisleIds: aisleIdsInput,
    });
    if (!request.success) return refuseInput('Invalid grocery aisle order');
    return useCase.execute(request.data.aisleIds);
}

// R8: refused while products are left in it, with how many.
export function deleteGroceryAisle(
    aisleIdInput: unknown,
    useCase: DeleteGroceryAisleUseCase,
): Promise<Result<null, GroceryRefusal>> {
    const aisleId = aisleIdOf(aisleIdInput);
    if (aisleId === null) return refuseInput('Invalid grocery aisle');
    return useCase.execute(aisleId);
}
