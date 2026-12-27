import { GroceryListKindEnum } from '@cocooning/couple-shared-kernel/enums';
import { GroceryAisleCreatedEvent } from '../../domain/events/grocery-aisle-created.event';
import { GroceryAisleDeletedEvent } from '../../domain/events/grocery-aisle-deleted.event';
import { GroceryAisleRenamedEvent } from '../../domain/events/grocery-aisle-renamed.event';
import { GroceryAislesReorderedEvent } from '../../domain/events/grocery-aisles-reordered.event';
import { GroceryProductCreatedEvent } from '../../domain/events/grocery-product-created.event';
import { GroceryProductDeletedEvent } from '../../domain/events/grocery-product-deleted.event';
import { GroceryProductEditedEvent } from '../../domain/events/grocery-product-edited.event';
import { GroceryProductMarkedMissingEvent } from '../../domain/events/grocery-product-marked-missing.event';
import { GroceryProductUnmarkedMissingEvent } from '../../domain/events/grocery-product-unmarked-missing.event';
import type { GroceryAisle } from '../../domain/models/grocery-aisle.aggregate';
import type { GroceryProduct } from '../../domain/models/grocery-product.aggregate';
import { GroceryAisleId } from '../../domain/value-objects/grocery-aisle-id.vo';
import { GroceriesTestContext } from '../../__tests__/fixtures/groceries-test.context';
import {
    AS_A,
    AS_B,
    COUPLE_ID,
    NOW,
    PARTNER_B,
    idOf,
} from '../../__tests__/fixtures/groceries-test.data';

const { MINE, PARTNER } = GroceryListKindEnum;

// Decision 0081, R12 to R16 of messaging: what the groceries write in grocery_event, with the state, for the relay.
describe('Feature: the gestures on the groceries, told to the other partner', () => {
    let ctx: GroceriesTestContext;
    let canned: GroceryAisle;
    let tuna: GroceryProduct;

    beforeEach(() => {
        ctx = new GroceriesTestContext();
        canned = ctx.givenAisleOf(AS_A);
        tuna = ctx.givenProductOf(AS_A, canned);
    });
    afterEach(() => GroceryAisleId.resetForTests());

    const eventOf = (
        eventName: string,
        aggregateId: string,
        data: unknown,
        eventNumber = 3,
    ) => ({
        eventId: idOf(eventNumber),
        eventName,
        aggregateId,
        context: { coupleId: COUPLE_ID, userId: PARTNER_B },
        data,
        occurredAt: NOW,
    });
    const TUNA = { title: 'Thon en boîte' };
    const tunaId = () => tuna.id.getValue();
    const mark = (kind: typeof MINE | typeof PARTNER) =>
        ctx
            .markGroceryProductMissingUseCase()
            .execute(AS_B, { kind, productId: tunaId() });
    const unmark = (kind: typeof MINE | typeof PARTNER) =>
        ctx
            .unmarkGroceryProductMissingUseCase()
            .execute(AS_B, { kind, productId: tunaId() });

    describe('Scenario: R2, « il manque » and « on l’a » in the home of the other partner', () => {
        it('records the mark of a product that was there, by its name', async () => {
            await mark(PARTNER);
            expect(ctx.outbox.persistedEvents).toEqual([
                eventOf(
                    GroceryProductMarkedMissingEvent.EVENT_NAME,
                    tunaId(),
                    TUNA,
                ),
            ]);
        });

        it('records « on l’a » of a product that was missing', async () => {
            await ctx.givenMissing(AS_A, MINE, tuna);
            await unmark(PARTNER);
            expect(ctx.outbox.persistedEvents).toEqual([
                eventOf(
                    GroceryProductUnmarkedMissingEvent.EVENT_NAME,
                    tunaId(),
                    TUNA,
                ),
            ]);
        });

        it('records nothing when nothing changed: marked again, or unmarked when it was there', async () => {
            await ctx.givenMissing(AS_A, MINE, tuna);
            await mark(PARTNER);
            await ctx.unmarkGroceryProductMissingUseCase().execute(AS_B, {
                kind: PARTNER,
                productId: tunaId(),
            });
            await unmark(PARTNER);
            expect(ctx.outbox.persistedEvents).toEqual([
                eventOf(
                    GroceryProductUnmarkedMissingEvent.EVENT_NAME,
                    tunaId(),
                    TUNA,
                    4,
                ),
            ]);
        });
    });

    describe('Scenario: R13 of messaging, decision 0087, my own home is told to nobody', () => {
        it('records neither a mark nor « on l’a » in my « Chez moi »', async () => {
            await mark(MINE);
            await unmark(MINE);
            expect(ctx.outbox.persistedEvents).toEqual([]);
        });

        it('records a new product typed in my « Chez moi » without saying it is missing there', async () => {
            await ctx.createGroceryProductUseCase().execute(AS_B, {
                name: 'Rasoirs',
                aisleId: canned.id.getValue(),
                missingIn: MINE,
            });
            expect(ctx.outbox.persistedEvents).toEqual([
                eventOf(
                    GroceryProductCreatedEvent.EVENT_NAME,
                    idOf(3),
                    { title: 'Rasoirs', missingAtHome: false },
                    4,
                ),
            ]);
        });
    });

    describe('Scenario: R5 to R7, the products of the couple', () => {
        it('records a new product missing in the home of the other partner', async () => {
            await ctx.createGroceryProductUseCase().execute(AS_B, {
                name: 'Lait',
                aisleId: canned.id.getValue(),
                missingIn: PARTNER,
            });
            expect(ctx.outbox.persistedEvents).toEqual([
                eventOf(
                    GroceryProductCreatedEvent.EVENT_NAME,
                    idOf(3),
                    { title: 'Lait', missingAtHome: true },
                    4,
                ),
            ]);
        });

        it('records an edit by the new name, then a deletion', async () => {
            await ctx.editGroceryProductUseCase().execute(AS_B, {
                productId: tunaId(),
                name: 'Thon au naturel',
                aisleId: canned.id.getValue(),
            });
            await ctx
                .deleteGroceryProductUseCase()
                .execute(AS_B, { productId: tunaId() });
            const renamed = { title: 'Thon au naturel' };
            expect(ctx.outbox.persistedEvents).toEqual([
                eventOf(
                    GroceryProductEditedEvent.EVENT_NAME,
                    tunaId(),
                    renamed,
                ),
                eventOf(
                    GroceryProductDeletedEvent.EVENT_NAME,
                    tunaId(),
                    renamed,
                    4,
                ),
            ]);
        });
    });

    describe('Scenario: R8, the aisles of the couple', () => {
        it('records an aisle added, renamed, reordered and deleted', async () => {
            const view = await ctx
                .createGroceryAisleUseCase()
                .execute(AS_B, { name: 'Bébé' });
            await ctx
                .renameGroceryAisleUseCase()
                .execute(AS_B, { aisleId: view.aisleId, name: 'Enfants' });
            await ctx.reorderGroceryAislesUseCase().execute(AS_B, {
                aisleIds: [view.aisleId, canned.id.getValue()],
            });
            await ctx
                .deleteGroceryAisleUseCase()
                .execute(AS_B, { aisleId: view.aisleId });
            expect(ctx.outbox.persistedEvents).toEqual([
                eventOf(
                    GroceryAisleCreatedEvent.EVENT_NAME,
                    idOf(3),
                    { title: 'Bébé' },
                    4,
                ),
                eventOf(
                    GroceryAisleRenamedEvent.EVENT_NAME,
                    idOf(3),
                    { title: 'Enfants' },
                    5,
                ),
                eventOf(
                    GroceryAislesReorderedEvent.EVENT_NAME,
                    COUPLE_ID,
                    null,
                    6,
                ),
                eventOf(
                    GroceryAisleDeletedEvent.EVENT_NAME,
                    idOf(3),
                    { title: 'Enfants' },
                    7,
                ),
            ]);
        });
    });

    describe('Scenario: R9, the starter set', () => {
        it('records nothing: nobody is told', async () => {
            GroceryAisleId.resetForTests();
            const fresh = new GroceriesTestContext();
            await fresh.createStarterGroceryAislesUseCase().execute(AS_B);
            expect(fresh.outbox.persistedEvents).toEqual([]);
        });
    });
});
