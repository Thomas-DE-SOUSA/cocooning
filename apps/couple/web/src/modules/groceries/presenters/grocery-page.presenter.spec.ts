import {
    A_GROCERY_LIST_SUMMARY,
    A_PARTNER_GROCERY_LIST,
} from '@cocooning/couple-client-business-logic/testing';
import { ApiErrorCodeEnum } from '@cocooning/couple-client-business-logic/shared';
import { WebRouterEnum } from '@cocooning/couple-shared-kernel/routers';
import { fail, ok } from '@cocooning/shared-kernel/utils';
import { GroceryListPageStepEnum } from '../view-models/grocery-list-page.view-model';
import { GroceryListsStepEnum } from '../view-models/grocery-lists-screen.view-model';
import { groceryListKindOf } from './grocery-href.presenter';
import { presentGroceryListPage } from './grocery-list-page.presenter';
import { presentGroceryListsPage } from './grocery-lists-page.presenter';

const refusal = (code: string, backendCode: string | null) => ({
    code: code as (typeof ApiErrorCodeEnum)[keyof typeof ApiErrorCodeEnum],
    message: 'Refused',
    backendCode,
    context: null,
});

const UNREACHABLE = refusal(ApiErrorCodeEnum.NETWORK_ERROR, null);

describe('Feature: the two grocery cards of the Lists tab (R1, R3)', () => {
    it('links « Chez moi » then « Chez mon âme sœur » to their page, with what is to buy', () => {
        expect(presentGroceryListsPage(ok(A_GROCERY_LIST_SUMMARY))).toEqual({
            redirectTo: null,
            viewModel: {
                step: GroceryListsStepEnum.CARDS,
                cards: [
                    {
                        kind: 'MINE',
                        href: '/lists/groceries/MINE',
                        missingCount: 0,
                    },
                    {
                        kind: 'PARTNER',
                        href: '/lists/groceries/PARTNER',
                        missingCount: 2,
                    },
                ],
            },
        });
    });

    it.each([
        [ApiErrorCodeEnum.UNAUTHORIZED, null, WebRouterEnum.ACCOUNT_SIGN_IN],
        [
            ApiErrorCodeEnum.NOT_FOUND,
            'GROCERY_COUPLE_NOT_PAIRED',
            WebRouterEnum.COUPLE_PAIRING,
        ],
    ])('sends a %s refusal elsewhere', (code, backendCode, route) => {
        expect(
            presentGroceryListsPage(fail(refusal(code, backendCode)))
                .redirectTo,
        ).toBe(route);
    });

    it('says when the cards could not be read', () => {
        expect(presentGroceryListsPage(fail(UNREACHABLE)).viewModel).toEqual({
            step: GroceryListsStepEnum.UNAVAILABLE,
            error: UNREACHABLE,
        });
    });
});

describe('Feature: the page of a grocery list', () => {
    it('reads the kind of the list in its address, nothing else', () => {
        expect(groceryListKindOf('PARTNER')).toBe('PARTNER');
        expect(groceryListKindOf('MINE')).toBe('MINE');
        expect(groceryListKindOf('chez-nous')).toBeNull();
    });

    it('goes back to the Lists tab for an unknown list', () => {
        expect(presentGroceryListPage(null, null).redirectTo).toBe('/lists');
    });

    it('gives the list, its aisles page and the way back', () => {
        const page = presentGroceryListPage('MINE', ok(A_PARTNER_GROCERY_LIST));

        expect(page.viewModel).toEqual({
            step: GroceryListPageStepEnum.LIST,
            screen: {
                kind: 'MINE',
                list: A_PARTNER_GROCERY_LIST,
                listHref: '/lists/groceries/MINE',
                aislesHref: '/lists/groceries/MINE/aisles',
                backHref: '/lists',
            },
        });
    });

    it('stays on the page when the list could not be read', () => {
        const page = presentGroceryListPage('PARTNER', fail(UNREACHABLE));

        expect(page.viewModel).toEqual(
            expect.objectContaining({
                step: GroceryListPageStepEnum.UNAVAILABLE,
                error: UNREACHABLE,
            }),
        );
    });
});
