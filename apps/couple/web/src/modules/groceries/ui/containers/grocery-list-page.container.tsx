'use client';

import {
    GroceryListPageStepEnum,
    type GroceryListPageViewModel,
} from '../../view-models/grocery-list-page.view-model';
import { GroceriesUnavailableContainer } from './groceries-unavailable.container';
import { GroceryListContainer } from './grocery-list.container';

type Props = { readonly viewModel: GroceryListPageViewModel };

// The page of « Chez moi » or « Chez mon âme sœur » (decision 0079).
export function GroceryListPageContainer({ viewModel }: Props) {
    if (viewModel.step === GroceryListPageStepEnum.UNAVAILABLE) {
        return <GroceriesUnavailableContainer error={viewModel.error} />;
    }
    return <GroceryListContainer screen={viewModel.screen} />;
}
