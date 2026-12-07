import { WebRouterEnum } from '@cocooning/couple-shared-kernel/routers';
import { isActiveTab } from './active-tab';

const NOTES_ROUTES = [
    WebRouterEnum.HOME,
    WebRouterEnum.NOTE_SPACE,
    WebRouterEnum.NOTE_EDITOR,
];

describe('Feature: the active tab (decisions 0044, 0053)', () => {
    it.each([
        ['the home of the notes', '/'],
        ['a space', '/spaces/SHARED'],
        ['the other space, a folder being in its query', '/spaces/PRIVATE'],
        ['the page of a note', '/notes/01936b2e-7c4a-7000-8000-0000000000d1'],
    ])('keeps "Notes" active on %s', (_label, pathname) => {
        expect(isActiveTab(pathname, NOTES_ROUTES)).toBe(true);
    });

    it.each([
        ['the agenda', '/agenda'],
        ['the "Nous" tab', '/couple'],
        ['the Wishlist tab', '/wishlist'],
    ])('leaves "Notes" inactive on %s', (_label, pathname) => {
        expect(isActiveTab(pathname, NOTES_ROUTES)).toBe(false);
    });

    it('matches a route without a parameter exactly', () => {
        expect(isActiveTab('/agenda', [WebRouterEnum.AGENDA])).toBe(true);
        expect(isActiveTab('/agenda/old', [WebRouterEnum.AGENDA])).toBe(false);
    });

    it.each([
        ['a view', '/wishlist'],
        ['a wish', '/wishlist/01936b2e-7c4a-7000-8000-0000000000e1'],
    ])('keeps "Wishlist" active on %s (decision 0063)', (_label, pathname) => {
        expect(
            isActiveTab(pathname, [WebRouterEnum.WISHLIST, WebRouterEnum.WISH]),
        ).toBe(true);
    });

    it('leaves "Wishlist" inactive on the hidden Lists tab (decision 0063)', () => {
        expect(
            isActiveTab('/lists', [WebRouterEnum.WISHLIST, WebRouterEnum.WISH]),
        ).toBe(false);
    });

    it.each([
        ['a view', '/dates'],
        ['a date', '/dates/01936b2e-7c4a-7000-8000-000000000b11'],
    ])('keeps "Dates" active on %s (decision 0070)', (_label, pathname) => {
        expect(
            isActiveTab(pathname, [
                WebRouterEnum.OUTINGS,
                WebRouterEnum.OUTING,
            ]),
        ).toBe(true);
    });
});
