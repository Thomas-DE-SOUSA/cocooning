import type { ExecutionContext } from '@cocooning/shared-kernel/domain';

// Decision 0087: the context of the groceries also knows the other partner, whose home « Chez mon âme sœur » is.
export type GroceriesExecutionContext = ExecutionContext & {
    readonly partnerId: string;
};
