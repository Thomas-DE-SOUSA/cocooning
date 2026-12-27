import {
    type GroceryListsPage,
    type GroceryListsReading,
    GroceryListsStepEnum,
} from '../view-models/grocery-lists-screen.view-model';
import { groceryListHref } from './grocery-href.presenter';
import { redirectOfRefusal } from './reading-refusal.presenter';

// R1, R3: my « Chez moi » then « Chez mon âme sœur », in the order of the API, each with what is to buy and its page.
export function presentGroceryListsPage(
    reading: GroceryListsReading,
): GroceryListsPage {
    if (reading.success) {
        return {
            redirectTo: null,
            viewModel: {
                step: GroceryListsStepEnum.CARDS,
                cards: reading.value.items.map(({ kind, missingCount }) => ({
                    kind,
                    href: groceryListHref(kind),
                    missingCount,
                })),
            },
        };
    }
    const route = redirectOfRefusal(reading.error);
    if (route !== null) return { redirectTo: route, viewModel: null };
    return {
        redirectTo: null,
        viewModel: {
            step: GroceryListsStepEnum.UNAVAILABLE,
            error: reading.error,
        },
    };
}
