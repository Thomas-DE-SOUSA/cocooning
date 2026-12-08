import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
    type ThemePreference,
    ThemePreferenceEnum,
} from '@/shared/application/theme/theme-preference';
import { WithI18n } from '@/testing/with-i18n';
import { ThemeChoiceView } from './theme-choice.view';

function renderView(preference: ThemePreference, isPending = false) {
    const chosen: ThemePreference[] = [];
    render(
        <WithI18n>
            <ThemeChoiceView
                preference={preference}
                isPending={isPending}
                onChoose={(choice) => chosen.push(choice)}
            />
        </WithI18n>,
    );
    return { chosen, user: userEvent.setup() };
}

const radio = (name: string) => screen.getByRole('radio', { name });

describe('Feature: the theme of this phone in « Nous »', () => {
    it('offers « Auto », « Clair » and « Sombre » in one group', () => {
        renderView(ThemePreferenceEnum.SYSTEM);

        expect(screen.getByRole('radiogroup', { name: 'Thème' })).toBeTruthy();
        expect(
            screen.getAllByRole('radio').map((option) => option.textContent),
        ).toEqual(['Auto', 'Clair', 'Sombre']);
    });

    it('checks the chosen theme only', () => {
        renderView(ThemePreferenceEnum.DARK);

        expect(radio('Sombre').getAttribute('aria-checked')).toBe('true');
        expect(radio('Auto').getAttribute('aria-checked')).toBe('false');
        expect(radio('Clair').getAttribute('aria-checked')).toBe('false');
    });

    it('sends the theme touched', async () => {
        const { chosen, user } = renderView(ThemePreferenceEnum.SYSTEM);

        await user.click(radio('Clair'));

        expect(chosen).toEqual([ThemePreferenceEnum.LIGHT]);
    });

    it('waits while a choice is being saved', () => {
        renderView(ThemePreferenceEnum.SYSTEM, true);

        expect(
            screen
                .getAllByRole('radio')
                .every((option) => option.hasAttribute('disabled')),
        ).toBe(true);
    });
});
