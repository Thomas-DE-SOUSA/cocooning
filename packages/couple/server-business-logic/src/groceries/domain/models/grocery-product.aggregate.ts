import {
    type GroceryListKind,
    GroceryListKindEnum,
} from '@cocooning/couple-shared-kernel/enums';
import {
    AggregateRoot,
    type DomainEventBase,
    EntityMetadata,
} from '@cocooning/shared-kernel/domain';
import { GroceryProductCreatedEvent } from '../events/grocery-product-created.event';
import { GroceryProductDeletedEvent } from '../events/grocery-product-deleted.event';
import { GroceryProductEditedEvent } from '../events/grocery-product-edited.event';
import { GroceryProductMarkedMissingEvent } from '../events/grocery-product-marked-missing.event';
import { GroceryProductUnmarkedMissingEvent } from '../events/grocery-product-unmarked-missing.event';
import {
    type GroceryFactData,
    type GroceriesEventParams,
    groceriesEventParamsOf,
} from '../events/groceries-event-params';
import type { GroceryList } from '../value-objects/grocery-list.vo';
import { GroceryProductId } from '../value-objects/grocery-product-id.vo';
import { GroceryProductName } from '../value-objects/grocery-product-name.vo';
import type {
    CreateGroceryProductInput,
    GroceryProductProps,
    GroceryProductSnapshot,
} from './grocery-product.aggregate.type';

const INITIAL_VERSION = 1;

type GroceryProductFactClass = new (
    params: GroceriesEventParams<GroceryFactData>,
) => DomainEventBase<GroceryFactData>;

// R5: a product of the couple, in one aisle, offered in the three lists. Whether it is missing is not its state but
// a row of the list (decision 0078). Its facts on « Chez nous » are told to the other partner (decision 0081).
export class GroceryProduct extends AggregateRoot {
    private constructor(private readonly props: GroceryProductProps) {
        super();
    }

    static create(input: CreateGroceryProductInput, now: Date): GroceryProduct {
        return new GroceryProduct({
            ...input,
            id: GroceryProductId.generate(),
            version: INITIAL_VERSION,
            metadata: EntityMetadata.create(now),
        });
    }

    // R5, R6: a product a partner adds, missing right away where it was typed; the starter set uses create, which records
    // nothing. R13 of messaging: the event says « Chez nous » only, never a « Chez moi ».
    static add(
        input: CreateGroceryProductInput,
        missingIn: GroceryListKind | null,
        now: Date,
    ): GroceryProduct {
        const product = GroceryProduct.create(input, now);
        const missingAtHome = missingIn === GroceryListKindEnum.HOME;
        const data = { ...product.fact(), missingAtHome };
        product.addDomainEvent(
            new GroceryProductCreatedEvent(
                groceriesEventParamsOf(product.props, input.ownerId, now, data),
            ),
        );
        return product;
    }

    static fromSnapshot(snapshot: GroceryProductSnapshot): GroceryProduct {
        return new GroceryProduct({
            id: GroceryProductId.from(snapshot.id),
            coupleId: snapshot.coupleId,
            ownerId: snapshot.ownerId,
            name: GroceryProductName.from(snapshot.name),
            aisleId: snapshot.aisleId,
            version: snapshot.version,
            metadata: EntityMetadata.fromSnapshot(snapshot.metadata),
        });
    }

    // R7: either partner renames a product or moves it to another aisle, in one edit.
    edit(
        userId: string,
        name: GroceryProductName,
        aisleId: string,
        now: Date,
    ): void {
        this.props.name = name;
        this.props.aisleId = aisleId;
        this.props.metadata = this.props.metadata.recordUpdate(now);
        this.record(GroceryProductEditedEvent, userId, now);
    }

    // R7: for good, with its rows « il manque ».
    delete(userId: string, now: Date): void {
        this.record(GroceryProductDeletedEvent, userId, now);
    }

    // R2: « il manque » is a row of the list, not a state; R1, R13 of messaging: only « Chez nous » is told.
    markMissingIn(userId: string, list: GroceryList, now: Date): void {
        if (list.kind !== GroceryListKindEnum.HOME) return;
        this.record(GroceryProductMarkedMissingEvent, userId, now);
    }

    unmarkMissingIn(userId: string, list: GroceryList, now: Date): void {
        if (list.kind !== GroceryListKindEnum.HOME) return;
        this.record(GroceryProductUnmarkedMissingEvent, userId, now);
    }

    get id(): GroceryProductId {
        return this.props.id;
    }

    get name(): string {
        return this.props.name.value;
    }

    get aisleId(): string {
        return this.props.aisleId;
    }

    get updatedAt(): Date {
        return this.props.metadata.updatedAt;
    }

    toSnapshot(): GroceryProductSnapshot {
        return {
            id: this.props.id.getValue(),
            coupleId: this.props.coupleId,
            ownerId: this.props.ownerId,
            name: this.props.name.value,
            normalizedName: this.props.name.normalized,
            aisleId: this.props.aisleId,
            version: this.props.version,
            metadata: this.props.metadata.toSnapshot(),
        };
    }

    private fact(): GroceryFactData {
        return { title: this.props.name.value };
    }

    private record(
        Event: GroceryProductFactClass,
        userId: string,
        now: Date,
    ): void {
        this.addDomainEvent(
            new Event(
                groceriesEventParamsOf(this.props, userId, now, this.fact()),
            ),
        );
    }
}
