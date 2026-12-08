import { ApiErrorCodeEnum } from '@cocooning/couple-client-business-logic/shared';
import {
    A_DONE_OUTING,
    A_PLANNED_OUTING_LIST,
    A_PRIVATE_OUTING,
    A_RESTAURANT_OUTING_LABEL,
    AN_EXPO_OUTING_LABEL,
    AN_OUTING,
    AN_OUTING_LABEL_LIST,
    AN_OUTING_MEMORY_LIST,
} from '@cocooning/couple-client-business-logic/testing';
import { fail, ok } from '@cocooning/shared-kernel/utils';
import type { OutingsReading } from '../view-models/outings-screen.view-model';
import { presentOutingsPage } from './outings-page.presenter';

const READING: OutingsReading = {
    planned: ok(A_PLANNED_OUTING_LIST),
    memories: ok(AN_OUTING_MEMORY_LIST),
    labels: ok(AN_OUTING_LABEL_LIST),
};

const refusal = (
    code: 'UNAUTHORIZED' | 'NETWORK_ERROR',
    backendCode: string | null = null,
) => fail({ code: ApiErrorCodeEnum[code], message: 'Refused', backendCode });

describe('Feature: the lists of the Dates tab (R1, R8, R12)', () => {
    it('R1: shows our shared dates in « Nos dates », with their card', () => {
        const page = presentOutingsPage('OURS', READING);

        expect(page.viewModel).toMatchObject({
            step: 'PLANNED',
            view: 'OURS',
            cards: [
                {
                    outingId: AN_OUTING.outingId,
                    href: `/dates/${AN_OUTING.outingId}`,
                    price: '€€',
                    areaText: { display: 'PARIS_DISTRICT', district: 10 },
                    label: A_RESTAURANT_OUTING_LABEL,
                    isShared: true,
                    photoSrc: `/api/outings/${AN_OUTING.outingId}/photo?v=${AN_OUTING.photoId}`,
                },
            ],
        });
    });

    it('R1: shows my private dates in « Mes dates »', () => {
        const page = presentOutingsPage('MINE', READING);

        expect(page.viewModel).toMatchObject({
            cards: [
                {
                    outingId: A_PRIVATE_OUTING.outingId,
                    price: expect.stringMatching(/^€ · 12,50\s€$/),
                },
            ],
        });
    });

    it('R8: counts the dates of every list that carry each label', () => {
        const page = presentOutingsPage('OURS', READING);

        expect(page.viewModel).toMatchObject({
            labelUseCounts: {
                [A_RESTAURANT_OUTING_LABEL.outingLabelId]: 2,
                [AN_EXPO_OUTING_LABEL.outingLabelId]: 1,
            },
        });
    });

    it('R12: shows « Souvenirs » by their most recent memory, with their count', () => {
        const page = presentOutingsPage('MEMORIES', READING);

        expect(page.viewModel).toMatchObject({
            step: 'MEMORIES',
            sharedMemoryCount: 1,
            privateMemoryCount: 0,
            memories: [
                {
                    outingId: A_DONE_OUTING.outingId,
                    isPrivate: false,
                    latest: {
                        day: 'samedi 7 novembre 2026',
                        note: 'La mousse au chocolat à volonté !',
                    },
                    photoSrc: `/api/outings/${A_DONE_OUTING.outingId}/photo?v=${A_DONE_OUTING.photoId}`,
                },
            ],
        });
    });

    it('R13: counts apart and marks the memories of a date I kept for me', () => {
        const mine = {
            ...A_DONE_OUTING,
            outingId: A_PRIVATE_OUTING.outingId,
            visibility: A_PRIVATE_OUTING.visibility,
        };
        const page = presentOutingsPage('MEMORIES', {
            ...READING,
            memories: ok({ items: [A_DONE_OUTING, mine] }),
        });

        expect(page.viewModel).toMatchObject({
            sharedMemoryCount: 1,
            privateMemoryCount: 1,
            memories: [{ isPrivate: false }, { isPrivate: true }],
        });
    });

    it('sends a refused session to sign-in and a couple not formed to pairing', () => {
        expect(
            presentOutingsPage('OURS', {
                ...READING,
                labels: refusal('UNAUTHORIZED'),
            }).redirectTo,
        ).toBe('/sign-in');
        expect(
            presentOutingsPage('OURS', {
                ...READING,
                planned: refusal('NETWORK_ERROR', 'OUTING_COUPLE_NOT_PAIRED'),
            }).redirectTo,
        ).toBe('/pairing');
    });

    it('stays on the tab, unavailable, when a list cannot be read', () => {
        const page = presentOutingsPage('MEMORIES', {
            ...READING,
            memories: refusal('NETWORK_ERROR'),
        });

        expect(page.viewModel).toMatchObject({ step: 'UNAVAILABLE' });
    });
});
