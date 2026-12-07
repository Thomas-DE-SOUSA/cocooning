import { AN_OUTING_LABEL_LIST } from '@cocooning/couple-client-business-logic/testing';
import { render, screen } from '@testing-library/react';
import { WithI18n } from '@/testing/with-i18n';
import { presentNewOuting } from '../../presenters/outing-form.presenter';
import type { OutingDetail } from '../../view-models/outing-page.view-model';
import { DA_MIMMO_CARD } from './__tests__/outing-cards';
import { OutingDetailView } from './outing-detail.view';

const DETAIL: OutingDetail = {
    card: DA_MIMMO_CARD,
    note: 'Réserver le soir.',
    link: { href: 'https://damimmo.example', domain: 'damimmo.example' },
    isDone: false,
    memories: [],
    backHref: '/dates?view=OURS',
    labels: AN_OUTING_LABEL_LIST.items,
    edition: presentNewOuting('SHARED', {}),
    today: '2026-12-07',
};

const renderDetail = (outing: OutingDetail, mapsHref: string | null) =>
    render(
        <WithI18n>
            <OutingDetailView
                outing={outing}
                mapsHref={mapsHref}
                actions={<p>actions</p>}
            />
        </WithI18n>,
    );

describe('Feature: the page of a date (R3 to R5, R10, R12)', () => {
    it('shows its label, cuisine and price, its name, who added it, its address with « Y aller » and its link', () => {
        renderDetail(DETAIL, 'https://maps.apple.com/?q=x');

        expect(screen.getByText('Restaurant · Italien · €€')).toBeTruthy();
        expect(screen.getByRole('heading', { name: 'Da Mimmo' })).toBeTruthy();
        expect(
            screen.getByText('Ajouté par ton âme sœur · Nos dates'),
        ).toBeTruthy();
        expect(
            screen.getByRole('link', { name: 'Y aller' }).getAttribute('href'),
        ).toBe('https://maps.apple.com/?q=x');
        expect(screen.getByText('Paris 10e')).toBeTruthy();
        expect(
            screen.getByRole('link', { name: 'damimmo.example' }),
        ).toBeTruthy();
        expect(
            screen
                .getByRole('link', { name: 'Retour aux dates' })
                .getAttribute('href'),
        ).toBe('/dates?view=OURS');
    });

    it('R12: shows the memories of a date done', () => {
        renderDetail(
            {
                ...DETAIL,
                isDone: true,
                memories: [
                    {
                        outingMemoryId: 'm',
                        day: 'samedi 7 novembre 2026',
                        note: 'Top',
                        photoSrc: null,
                    },
                ],
            },
            null,
        );

        expect(
            screen.getByText('Fait ensemble : il est dans « Souvenirs ».'),
        ).toBeTruthy();
        expect(screen.getByText('samedi 7 novembre 2026')).toBeTruthy();
        expect(screen.queryByRole('link', { name: 'Y aller' })).toBeNull();
    });
});
