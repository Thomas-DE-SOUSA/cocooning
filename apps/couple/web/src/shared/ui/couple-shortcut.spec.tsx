import { WebRouterEnum } from '@cocooning/couple-shared-kernel/routers';
import { render, screen } from '@testing-library/react';
import { CoupleShortcut } from './couple-shortcut';

describe('Feature: the heart that opens "Nous"', () => {
    it('links to the page of the couple under its label', () => {
        render(<CoupleShortcut label="Nous" />);

        expect(
            screen.getByRole('link', { name: 'Nous' }).getAttribute('href'),
        ).toBe(WebRouterEnum.COUPLE_OVERVIEW);
    });
});
