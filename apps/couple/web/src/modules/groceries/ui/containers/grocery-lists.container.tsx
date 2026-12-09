'use client';

import {
    GroceryListsStepEnum,
    type GroceryListsViewModel,
} from '../../view-models/grocery-lists-screen.view-model';
import { GroceryListsCardsView } from '../views/grocery-lists-cards.view';
import { GroceriesUnavailableContainer } from './groceries-unavailable.container';

type Props = { readonly viewModel: GroceryListsViewModel };

// The two grocery cards of the Lists tab; the tab reads them again on its return to the foreground (module notes).
export function GroceryListsContainer({ viewModel }: Props) {
    if (viewModel.step === GroceryListsStepEnum.UNAVAILABLE) {
        return <GroceriesUnavailableContainer error={viewModel.error} />;
    }
    return <GroceryListsCardsView cards={viewModel.cards} />;
}
