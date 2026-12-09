import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import {
    type GroceryChange,
    changeOfEveryList,
} from '../models/grocery-change';
import { GroceryAisle } from '../models/grocery-aisle.aggregate';
import { GroceryProduct } from '../models/grocery-product.aggregate';
import { STARTER_GROCERY_AISLES } from '../models/starter-grocery-aisles';
import type { GroceryAisleRepository } from '../ports/grocery-aisle.repository';
import { GroceryAisleName } from '../value-objects/grocery-aisle-name.vo';
import { GroceryProductName } from '../value-objects/grocery-product-name.vo';

export type StarterGrocerySet = {
    readonly aisles: ReadonlyArray<GroceryAisle>;
    readonly products: ReadonlyArray<GroceryProduct>;
    readonly changes: ReadonlyArray<GroceryChange>;
};

const NOTHING_TO_CREATE: StarterGrocerySet = {
    aisles: [],
    products: [],
    changes: [],
};

const starterAisleOf = (
    context: ExecutionContext,
    name: string,
    position: number,
    now: Date,
): GroceryAisle =>
    GroceryAisle.create(
        {
            coupleId: context.coupleId,
            ownerId: context.userId,
            name: GroceryAisleName.from(name),
            position,
        },
        now,
    );

const starterProductsOf = (
    context: ExecutionContext,
    aisle: GroceryAisle,
    names: ReadonlyArray<string>,
    now: Date,
): ReadonlyArray<GroceryProduct> =>
    names.map((name) =>
        GroceryProduct.create(
            {
                coupleId: context.coupleId,
                ownerId: context.userId,
                name: GroceryProductName.from(name),
                aisleId: aisle.id.getValue(),
            },
            now,
        ),
    );

export class StarterGroceryAislesService {
    constructor(private readonly aisleRepository: GroceryAisleRepository) {}

    // R9, decision 0078: the starter set for a couple without any aisle, nothing otherwise; every list is told once.
    async missingStarterSet(
        context: ExecutionContext,
        now: Date,
    ): Promise<StarterGrocerySet> {
        const aisles = await this.aisleRepository.findAll(context.coupleId);
        if (aisles.length > 0) return NOTHING_TO_CREATE;
        const created = STARTER_GROCERY_AISLES.map(
            ({ name, products }, position) => ({
                aisle: starterAisleOf(context, name, position, now),
                products,
            }),
        );
        return {
            aisles: created.map(({ aisle }) => aisle),
            products: created.flatMap(({ aisle, products }) =>
                starterProductsOf(context, aisle, products, now),
            ),
            changes: [changeOfEveryList(context, null)],
        };
    }
}
