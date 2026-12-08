import { Drawer } from '@cocooning/design-system';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { WithI18n } from '@/testing/with-i18n';
import { AroundMeExplanationSheetView } from './around-me-explanation-sheet.view';

function renderExplanation() {
    const events: string[] = [];
    render(
        <WithI18n>
            <Drawer open>
                <AroundMeExplanationSheetView
                    onContinue={() => events.push('continue')}
                    onDismiss={() => events.push('dismiss')}
                />
            </Drawer>
        </WithI18n>,
    );
    return { events, user: userEvent.setup() };
}

describe('Feature: why « Autour de moi » asks for my position (R17)', () => {
    it('says the position stays on the phone before it is asked', () => {
        renderExplanation();

        const sheet = screen.getByRole('dialog', {
            name: 'Les dates autour de toi',
        });
        expect(sheet.getAttribute('aria-describedby')).toBeTruthy();
        expect(
            screen.getByText(
                /elle reste sur ton téléphone, jamais envoyée ni gardée/,
            ),
        ).toBeTruthy();
    });

    it('goes on or waits, as the partner chooses', async () => {
        const { events, user } = renderExplanation();

        await user.click(screen.getByRole('button', { name: 'Continuer' }));
        await user.click(
            screen.getByRole('button', { name: 'Pas maintenant' }),
        );

        expect(events).toEqual(['continue', 'dismiss']);
    });
});
