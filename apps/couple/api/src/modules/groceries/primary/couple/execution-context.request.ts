import { MissingExecutionContextException } from '@cocooning/couple-shared-kernel/exceptions';
import type { GroceriesExecutionContext } from '@cocooning/couple-server-business-logic/groceries';
import type { Request } from 'express';

const EXECUTION_CONTEXT = Symbol('GROCERIES_EXECUTION_CONTEXT');

type RequestWithCouple = Request & {
    [EXECUTION_CONTEXT]?: GroceriesExecutionContext;
};

export function attachExecutionContext(
    request: Request,
    context: GroceriesExecutionContext,
): void {
    (request as RequestWithCouple)[EXECUTION_CONTEXT] = context;
}

// A route without GroceriesCoupleGuard has no couple: reading one there is a programming error, answered 500.
export function readExecutionContext(
    request: Request,
): GroceriesExecutionContext {
    const context = (request as RequestWithCouple)[EXECUTION_CONTEXT];
    if (context === undefined) {
        throw new MissingExecutionContextException(['coupleId', 'userId']);
    }
    return context;
}
