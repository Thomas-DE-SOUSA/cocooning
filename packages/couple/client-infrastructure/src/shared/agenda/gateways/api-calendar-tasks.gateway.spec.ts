import { FakeFetch } from '@cocooning/client-infrastructure/testing';
import { ApiErrorCodeEnum } from '@cocooning/couple-client-business-logic/shared';
import {
    A_CALENDAR_TASK,
    A_CALENDAR_TASK_LIST,
} from '@cocooning/couple-client-business-logic/testing';
import { AgendaExceptionCodeEnum } from '@cocooning/couple-contract/agenda';
import {
    CalendarEventAudienceEnum,
    CalendarEventVisibilityEnum,
} from '@cocooning/couple-shared-kernel/enums';
import { fail, ok } from '@cocooning/shared-kernel/utils';
import { createCoupleHttpConfig } from '../../couple-http-config';
import { resolveCalendarTasksEndpoints } from '../endpoints/calendar-tasks.endpoints';
import { ApiCalendarTasksGateway } from './api-calendar-tasks.gateway';

const TASK_ID = A_CALENDAR_TASK.calendarTaskId;
const TASK_URL = `http://api.test/calendar-tasks/${TASK_ID}`;
const COMPLETION_URL = `${TASK_URL}/completions/2026-12-07`;
const SESSION_COOKIE = { Cookie: 'cocooning_session=session-token-1' };
const ACCEPT = { Accept: 'application/json' };
const JSON_BODY = { ...ACCEPT, 'Content-Type': 'application/json' };
const MEDICINE = {
    title: 'Médicament du chat',
    audience: CalendarEventAudienceEnum.BOTH,
    visibility: CalendarEventVisibilityEnum.SHARED,
    intervalDays: 3,
    anchorOn: '2026-12-07',
    endsOn: null,
    reminderAt: '08:00',
};

const aGateway = (token: string | null = 'session-token-1') =>
    new ApiCalendarTasksGateway(
        resolveCalendarTasksEndpoints('http://api.test'),
        createCoupleHttpConfig(5000),
        () => Promise.resolve(token),
    );

const anApiRefusal = (status: number, code: string, message: string) =>
    JSON.stringify({ status, code, message, context: null });

describe('Feature: the PWA reaches the tasks of the couple through the API', () => {
    let fakeFetch: FakeFetch;

    beforeEach(() => {
        fakeFetch = new FakeFetch();
        fakeFetch.install();
    });
    afterEach(() => fakeFetch.restore());

    describe('Scenario: each action for the signed-in partner (R15 to R19)', () => {
        it('lists the tasks with the session cookie', async () => {
            fakeFetch.givenResponse(200, JSON.stringify(A_CALENDAR_TASK_LIST));
            await expect(aGateway().list()).resolves.toEqual(
                ok(A_CALENDAR_TASK_LIST),
            );
            expect(fakeFetch.calls).toEqual([
                {
                    url: 'http://api.test/calendar-tasks',
                    method: 'GET',
                    headers: { ...ACCEPT, ...SESSION_COOKIE },
                    body: null,
                },
            ]);
        });

        it('creates with a trimmed title and edits the whole form in PUT', async () => {
            fakeFetch.givenResponse(200, JSON.stringify(A_CALENDAR_TASK));
            await expect(
                aGateway().create({
                    ...MEDICINE,
                    title: ' Médicament du chat ',
                }),
            ).resolves.toEqual(ok(A_CALENDAR_TASK));
            await aGateway().edit(TASK_ID, MEDICINE);
            expect(fakeFetch.calls).toEqual([
                {
                    url: 'http://api.test/calendar-tasks',
                    method: 'POST',
                    headers: { ...JSON_BODY, ...SESSION_COOKIE },
                    body: JSON.stringify(MEDICINE),
                },
                {
                    url: TASK_URL,
                    method: 'PUT',
                    headers: { ...JSON_BODY, ...SESSION_COOKIE },
                    body: JSON.stringify(MEDICINE),
                },
            ]);
        });

        it('deletes a task from a 204 without body', async () => {
            fakeFetch.givenResponse(204, '');
            await expect(aGateway().delete(TASK_ID)).resolves.toEqual(ok(null));
            expect(fakeFetch.calls[0]).toMatchObject({
                url: TASK_URL,
                method: 'DELETE',
            });
        });

        it('checks the occurrence of a day, done today, and reads the task back', async () => {
            fakeFetch.givenResponse(200, JSON.stringify(A_CALENDAR_TASK));
            await expect(
                aGateway().check(TASK_ID, '2026-12-07', '2026-12-08'),
            ).resolves.toEqual(ok(A_CALENDAR_TASK));
            expect(fakeFetch.calls).toEqual([
                {
                    url: COMPLETION_URL,
                    method: 'PUT',
                    headers: { ...JSON_BODY, ...SESSION_COOKIE },
                    body: JSON.stringify({ doneOn: '2026-12-08' }),
                },
            ]);
        });

        it('unchecks the occurrence of a day from a 204 without body', async () => {
            fakeFetch.givenResponse(204, '');
            await expect(
                aGateway().uncheck(TASK_ID, '2026-12-07'),
            ).resolves.toEqual(ok(null));
            expect(fakeFetch.calls[0]).toMatchObject({
                url: COMPLETION_URL,
                method: 'DELETE',
            });
        });
    });

    describe('Scenario: the API refuses a task', () => {
        it.each([
            [
                'an occurrence replaced by the next one',
                422,
                AgendaExceptionCodeEnum.CALENDAR_TASK_OCCURRENCE_PASSED,
                ApiErrorCodeEnum.VALIDATION_ERROR,
                () => aGateway().check(TASK_ID, '2026-12-07', '2026-12-10'),
            ],
            [
                'the private task of the other',
                404,
                AgendaExceptionCodeEnum.CALENDAR_TASK_NOT_FOUND,
                ApiErrorCodeEnum.NOT_FOUND,
                () => aGateway().uncheck(TASK_ID, '2026-12-07'),
            ],
            [
                'a visibility reserved to the author',
                403,
                AgendaExceptionCodeEnum.CALENDAR_TASK_RESERVED_TO_OWNER,
                ApiErrorCodeEnum.FORBIDDEN,
                () => aGateway().edit(TASK_ID, MEDICINE),
            ],
        ])(
            'returns %s with the backend code',
            async (_label, status, backendCode, code, send) => {
                const message = 'Refused';
                fakeFetch.givenResponse(
                    status,
                    anApiRefusal(status, backendCode, message),
                );
                await expect(send()).resolves.toEqual(
                    fail({ code, message, backendCode }),
                );
            },
        );
    });

    describe('Scenario: a request outside the contract or without session', () => {
        it.each([
            [
                'an empty title',
                () => aGateway().create({ ...MEDICINE, title: ' ' }),
            ],
            [
                'an interval of 0 days',
                () =>
                    aGateway().edit(TASK_ID, { ...MEDICINE, intervalDays: 0 }),
            ],
            [
                'an occurrence that is not a day',
                () => aGateway().check(TASK_ID, '07/12/2026', '2026-12-08'),
            ],
            [
                'a done day that is not a day',
                () => aGateway().check(TASK_ID, '2026-12-07', 'today'),
            ],
            [
                'a task identifier that is not one',
                () => aGateway().uncheck('task', '2026-12-07'),
            ],
        ])('refuses %s without calling the API', async (_label, send) => {
            const result = await send();
            expect(result.success === false && result.error.code).toBe(
                ApiErrorCodeEnum.VALIDATION_ERROR,
            );
            expect(fakeFetch.calls).toEqual([]);
        });

        it('refuses without calling the API when there is no session', async () => {
            const result = await aGateway(null).list();
            expect(result.success === false && result.error.code).toBe(
                ApiErrorCodeEnum.UNAUTHORIZED,
            );
            expect(fakeFetch.calls).toEqual([]);
        });
    });
});
