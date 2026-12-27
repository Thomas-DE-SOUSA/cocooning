import {
    Controller,
    type MessageEvent,
    Param,
    Sse,
    UseGuards,
} from '@nestjs/common';
import {
    type GroceryListParamsRequest,
    GroceryListParamsRequestSchema,
} from '@cocooning/couple-contract/groceries';
import type { GroceriesExecutionContext } from '@cocooning/couple-server-business-logic/groceries';
import { ApiRouterEnum } from '@cocooning/couple-shared-kernel/routers';
import { ZodValidationPipe } from '@cocooning/server-infrastructure/nest';
import type { Observable } from 'rxjs';
import { GroceryLiveStreams } from '../../secondary/live';
import { CurrentCouple, GroceriesCoupleGuard } from '../couple';

// R10, decision 0078: the live signal of a list as text/event-stream, behind the session and couple guards; each
// `data:` is a GroceryLiveEvent of the contract. Closing the request closes the stream.
@Controller()
@UseGuards(GroceriesCoupleGuard)
export class WatchGroceryListController {
    constructor(private readonly groceryLiveStreams: GroceryLiveStreams) {}

    @Sse(ApiRouterEnum.GROCERY_LIST_LIVE)
    handle(
        @CurrentCouple() couple: GroceriesExecutionContext,
        @Param(new ZodValidationPipe(GroceryListParamsRequestSchema))
        params: GroceryListParamsRequest,
    ): Observable<MessageEvent> {
        return this.groceryLiveStreams.watch(couple, params.kind);
    }
}
