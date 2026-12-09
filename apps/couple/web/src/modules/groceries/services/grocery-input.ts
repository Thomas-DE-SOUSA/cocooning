import type { GroceryRefusal } from '@cocooning/couple-client-business-logic/groceries';
import { ApiErrorCodeEnum } from '@cocooning/couple-client-business-logic/shared';
import {
    GroceryAisleParamsRequestSchema,
    GroceryProductParamsRequestSchema,
} from '@cocooning/couple-contract/groceries';
import { fail, type Result } from '@cocooning/shared-kernel/utils';

// core-frontend.md rule 14: a server action is a public endpoint, every identifier is read again here.
export const invalidGroceryInput = (message: string): GroceryRefusal => ({
    code: ApiErrorCodeEnum.VALIDATION_ERROR,
    message,
    backendCode: null,
    context: null,
});

export const refuseInput = <T>(
    message: string,
): Promise<Result<T, GroceryRefusal>> =>
    Promise.resolve(fail(invalidGroceryInput(message)));

export const productIdOf = (input: unknown): string | null => {
    const params = GroceryProductParamsRequestSchema.safeParse({
        productId: input,
    });
    return params.success ? params.data.productId : null;
};

export const aisleIdOf = (input: unknown): string | null => {
    const params = GroceryAisleParamsRequestSchema.safeParse({
        aisleId: input,
    });
    return params.success ? params.data.aisleId : null;
};
