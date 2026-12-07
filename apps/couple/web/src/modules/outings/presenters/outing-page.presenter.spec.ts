import { ApiErrorCodeEnum } from '@cocooning/couple-client-business-logic/shared';
import {
    A_DONE_OUTING,
    A_PRIVATE_OUTING,
    AN_OUTING,
    AN_OUTING_LABEL_LIST,
} from '@cocooning/couple-client-business-logic/testing';
import { fail, ok } from '@cocooning/shared-kernel/utils';
import { presentOutingPage } from './outing-page.presenter';

const TODAY = '2026-12-07';
const read = (outing: typeof AN_OUTING) =>
    presentOutingPage(
        { outing: ok(outing), labels: ok(AN_OUTING_LABEL_LIST) },
        TODAY,
    );

describe('Feature: the page of a date (R1 to R14)', () => {
    it('shows a shared date of the other, its link by its domain, back to « Nos dates »', () => {
        expect(read(AN_OUTING).viewModel).toMatchObject({
            step: 'OUTING',
            outing: {
                link: {
                    href: 'https://damimmo.example',
                    domain: 'damimmo.example',
                },
                isDone: false,
                backHref: '/dates?view=OURS',
                today: TODAY,
                edition: {
                    mode: 'EDIT',
                    canMakePrivate: false,
                    visibility: 'SHARED',
                },
            },
        });
    });

    it('R2: lets the author of a date to do make it private', () => {
        expect(read(A_PRIVATE_OUTING).viewModel).toMatchObject({
            outing: {
                backHref: '/dates?view=MINE',
                edition: { canMakePrivate: true },
            },
        });
    });

    it('R12, R13: shows a date done with its memories, back to « Souvenirs »', () => {
        expect(
            read({ ...A_DONE_OUTING, isOwner: true }).viewModel,
        ).toMatchObject({
            outing: {
                isDone: true,
                backHref: '/dates?view=MEMORIES',
                memories: [{ day: 'samedi 7 novembre 2026', photoSrc: null }],
                edition: { canMakePrivate: false },
            },
        });
    });

    it('R1: sends a date gone, or a private date of the other, back to « Nos dates »', () => {
        const page = presentOutingPage(
            {
                outing: fail({
                    code: ApiErrorCodeEnum.NOT_FOUND,
                    message: 'Gone',
                    backendCode: 'OUTING_NOT_FOUND',
                }),
                labels: ok(AN_OUTING_LABEL_LIST),
            },
            TODAY,
        );

        expect(page.redirectTo).toBe('/dates?view=OURS');
    });
});
