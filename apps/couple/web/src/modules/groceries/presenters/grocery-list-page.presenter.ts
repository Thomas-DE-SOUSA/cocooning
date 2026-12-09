import type { GroceryListKind } from '@cocooning/couple-shared-kernel/enums';
import { WebRouterEnum } from '@cocooning/couple-shared-kernel/routers';
import {
    type GroceryListPage,
    GroceryListPageStepEnum,
    type GroceryListReading,
} from '../view-models/grocery-list-page.view-model';
import { groceryAislesHref, groceryListHref } from './grocery-href.presenter';
import { redirectOfRefusal } from './reading-refusal.presenter';

const BACK_TO_LISTS = WebRouterEnum.NOTE_LISTS;

// R1, R3: a grocery list (or the aisles page, which reads the same list, R5); an unknown kind goes back to the tab.
export function presentGroceryListPage(
    kind: GroceryListKind | null,
    reading: GroceryListReading | null,
): GroceryListPage {
    if (kind === null || reading === null) {
        return { redirectTo: BACK_TO_LISTS, viewModel: null };
    }
    if (!reading.success) {
        const route = redirectOfRefusal(reading.error);
        if (route !== null) return { redirectTo: route, viewModel: null };
        return {
            redirectTo: null,
            viewModel: {
                step: GroceryListPageStepEnum.UNAVAILABLE,
                error: reading.error,
                backHref: BACK_TO_LISTS,
            },
        };
    }
    return {
        redirectTo: null,
        viewModel: {
            step: GroceryListPageStepEnum.LIST,
            screen: {
                kind,
                list: reading.value,
                listHref: groceryListHref(kind),
                aislesHref: groceryAislesHref(kind),
                backHref: BACK_TO_LISTS,
            },
        },
    };
}
