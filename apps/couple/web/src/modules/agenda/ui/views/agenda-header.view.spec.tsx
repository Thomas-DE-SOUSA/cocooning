import { render, screen } from '@testing-library/react';
import { WithI18n } from '@/testing/with-i18n';
import { AgendaHeaderView } from './agenda-header.view';

describe('Feature: the header of the agenda that cannot be read', () => {
    it('shows the title of the tab and the heart of « Nous »', () => {
        render(
            <WithI18n>
                <AgendaHeaderView />
            </WithI18n>,
        );

        expect(
            screen.getByRole('heading', { level: 1, name: 'Agenda' }),
        ).not.toBeNull();
        expect(screen.getByRole('link', { name: 'Nous' })).not.toBeNull();
    });
});
