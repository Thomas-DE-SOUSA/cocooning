import { Injectable, type MessageEvent } from '@nestjs/common';
import type { GroceryLiveEvent } from '@cocooning/couple-contract/groceries';
import {
    type GroceriesExecutionContext,
    type GroceryChange,
    GroceryList,
    GroceryLiveNotifier,
} from '@cocooning/couple-server-business-logic/groceries';
import type { GroceryListKind } from '@cocooning/couple-shared-kernel/enums';
import { Logger } from '@cocooning/shared-kernel/ports';
import { Observable, interval, map, merge } from 'rxjs';
import { GroceryLiveViewers } from './grocery-live-viewers';

// Decision 0078: a comment every 25 seconds keeps the stream open through the proxies; a constant, not a setting.
export const GROCERY_LIVE_KEEP_ALIVE_MS = 25_000;
const KEEP_ALIVE: MessageEvent = { comment: 'keep-alive' };

// R10: the live signal of the groceries. The adapter of GroceryLiveNotifier, told after each write is committed, and
// the source of the SSE streams of GET /grocery-lists/:kind/live. Only identifiers cross it, never a name.
@Injectable()
export class GroceryLiveStreams extends GroceryLiveNotifier {
    private readonly viewers = new GroceryLiveViewers();

    constructor(private readonly logger: Logger) {
        super();
        this.logger.setContext(GroceryLiveStreams.name);
    }

    override notify(changes: ReadonlyArray<GroceryChange>): void {
        changes.forEach((change) => this.viewers.tell(change));
    }

    // R1, decision 0087: a stream watches a home, named from who opens it; both partners may watch either.
    watch(
        context: GroceriesExecutionContext,
        kind: GroceryListKind,
    ): Observable<MessageEvent> {
        const events = new Observable<GroceryLiveEvent>((subscriber) => {
            const viewer = {
                coupleId: context.coupleId,
                userId: context.userId,
                list: GroceryList.of(kind, context),
                send: (event: GroceryLiveEvent) => subscriber.next(event),
            };
            this.viewers.add(viewer);
            this.logger.debug('Grocery live stream opened', {
                coupleId: context.coupleId,
                kind,
            });
            return () => {
                this.viewers.remove(viewer);
                this.logger.debug('Grocery live stream closed', {
                    coupleId: context.coupleId,
                    kind,
                });
            };
        });
        const keepAlive = interval(GROCERY_LIVE_KEEP_ALIVE_MS).pipe(
            map(() => KEEP_ALIVE),
        );
        return merge(
            events.pipe(map((data): MessageEvent => ({ data }))),
            keepAlive,
        );
    }
}
