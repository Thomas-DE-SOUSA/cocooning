import type { MessageEvent } from '@nestjs/common';
import { GroceryList } from '@cocooning/couple-server-business-logic/groceries';
import type { GroceryListKind } from '@cocooning/couple-shared-kernel/enums';
import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import { FakeLoggerAdapter } from '@cocooning/shared-kernel/testing';
import type { Subscription } from 'rxjs';
import {
    GROCERY_LIVE_KEEP_ALIVE_MS,
    GroceryLiveStreams,
} from './grocery-live-streams';

const AS_A: ExecutionContext = { coupleId: 'couple', userId: 'partner-a' };
const AS_B: ExecutionContext = { coupleId: 'couple', userId: 'partner-b' };
const AS_STRANGER: ExecutionContext = { coupleId: 'other', userId: 'stranger' };
const PRESENT = { type: 'PRESENCE', partnerPresent: true };
const ALONE = { type: 'PRESENCE', partnerPresent: false };

type Phone = { readonly received: unknown[]; readonly close: () => void };

describe('Feature: the live signal of the grocery lists (R10, decision 0078)', () => {
    let streams: GroceryLiveStreams;
    let subscriptions: Subscription[];

    beforeEach(() => {
        streams = new GroceryLiveStreams(new FakeLoggerAdapter());
        subscriptions = [];
    });
    afterEach(() => subscriptions.forEach((s) => s.unsubscribe()));

    const open = (context: ExecutionContext, kind: GroceryListKind): Phone => {
        const received: unknown[] = [];
        const subscription = streams
            .watch(context, kind)
            .subscribe((event: MessageEvent) =>
                received.push(event.data ?? event.comment),
            );
        subscriptions.push(subscription);
        return { received, close: () => subscription.unsubscribe() };
    };

    const changed = (productId: string | null, actorId = 'partner-a') => ({
        type: 'CHANGED',
        productId,
        actorId,
    });

    it('says on opening whether the partner already watches « Chez nous », and tells him', () => {
        const a = open(AS_A, 'HOME');
        const b = open(AS_B, 'HOME');
        expect(a.received).toEqual([ALONE, PRESENT]);
        expect(b.received).toEqual([PRESENT]);
        b.close();
        expect(a.received).toEqual([ALONE, PRESENT, ALONE]);
    });

    it('R1: never says the other partner is on his « Chez moi »', () => {
        const a = open(AS_A, 'MINE');
        open(AS_B, 'MINE');
        expect(a.received).toEqual([ALONE]);
    });

    it('sends a change of « Chez nous » to both partners on it, never to « Chez moi » nor another couple', () => {
        const a = open(AS_A, 'HOME');
        const b = open(AS_B, 'HOME');
        const mine = open(AS_B, 'MINE');
        const stranger = open(AS_STRANGER, 'HOME');
        streams.notify([
            {
                coupleId: 'couple',
                list: GroceryList.home(),
                productId: 'tuna',
                actorId: 'partner-a',
            },
        ]);
        expect(a.received.at(-1)).toEqual(changed('tuna'));
        expect(b.received.at(-1)).toEqual(changed('tuna'));
        expect(mine.received).toEqual([ALONE]);
        expect(stranger.received).toEqual([ALONE]);
    });

    it('R1: sends a change of my « Chez moi » to me alone', () => {
        const mineOfA = open(AS_A, 'MINE');
        const mineOfB = open(AS_B, 'MINE');
        streams.notify([
            {
                coupleId: 'couple',
                list: GroceryList.mineOf('partner-a'),
                productId: 'deo',
                actorId: 'partner-a',
            },
        ]);
        expect(mineOfA.received).toEqual([ALONE, changed('deo')]);
        expect(mineOfB.received).toEqual([ALONE]);
    });

    it('sends a change of an aisle or a common product to every list of the couple', () => {
        const home = open(AS_A, 'HOME');
        const mine = open(AS_B, 'MINE');
        streams.notify([
            {
                coupleId: 'couple',
                list: null,
                productId: null,
                actorId: 'partner-b',
            },
        ]);
        expect(home.received.at(-1)).toEqual(changed(null, 'partner-b'));
        expect(mine.received.at(-1)).toEqual(changed(null, 'partner-b'));
    });

    it('sends nothing more to a phone that left', () => {
        const a = open(AS_A, 'HOME');
        a.close();
        streams.notify([
            {
                coupleId: 'couple',
                list: null,
                productId: null,
                actorId: 'partner-b',
            },
        ]);
        expect(a.received).toEqual([ALONE]);
    });

    it('keeps the stream open with a comment every 25 seconds', () => {
        jest.useFakeTimers();
        try {
            const a = open(AS_A, 'HOME');
            jest.advanceTimersByTime(GROCERY_LIVE_KEEP_ALIVE_MS);
            expect(a.received).toEqual([ALONE, 'keep-alive']);
        } finally {
            subscriptions.forEach((s) => s.unsubscribe());
            jest.useRealTimers();
        }
    });
});
