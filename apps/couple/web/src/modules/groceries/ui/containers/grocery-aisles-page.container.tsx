'use client';

import {
    GroceryListPageStepEnum,
    type GroceryListPageViewModel,
} from '../../view-models/grocery-list-page.view-model';
import { GroceriesUnavailableContainer } from './groceries-unavailable.container';
import { GroceryAislesContainer } from './grocery-aisles.container';

type Props = { readonly viewModel: GroceryListPageViewModel };

// « Rayons », reached from the « ⋯ » of a list, which it reads to know every aisle and product (R5, decision 0079).
export function GroceryAislesPageContainer({ viewModel }: Props) {
    if (viewModel.step === GroceryListPageStepEnum.UNAVAILABLE) {
        return <GroceriesUnavailableContainer error={viewModel.error} />;
    }
    return <GroceryAislesContainer screen={viewModel.screen} />;
}
