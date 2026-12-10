import { CalendarTaskResponseSchema } from '@cocooning/couple-contract/agenda';
import { readAgendaEvents } from '@cocooning/couple-e2e-shared/fixtures';
import {
    CalendarTaskCreatedEvent,
    CalendarTaskReminderDueEvent,
} from '@cocooning/couple-server-business-logic/agenda';
import { PushNotificationKindEnum } from '@cocooning/couple-shared-kernel/enums';
import {
    ApiRouterEnum,
    WebRouterEnum,
} from '@cocooning/couple-shared-kernel/routers';
import { CalendarTaskReminderScheduler } from '../../src/modules/agenda/primary/scheduler';
import { MessagingTestApp } from '../messaging/messaging-test-app';
import {
    COUPLE_ID,
    NOW,
    PARTNER_A,
    PARTNER_B,
    STRANGER,
} from '../messaging/messaging-test-data';
import {
    PHONE_OF_A,
    PHONE_OF_B,
    PHONE_OF_STRANGER,
    TABLET_OF_B,
} from '../messaging/push-test-data';
import {
    type CalendarTaskBody,
    MEDICINE,
    MONDAY,
    PRIVATE_CREAM,
    TUESDAY,
} from './calendar-task-test-data';

const REMINDER = PushNotificationKindEnum.CALENDAR_TASK_REMINDER;
const MILLISECONDS_PER_DAY = 86_400_000;
const BY_THE_APP = '00000000-0000-0000-0000-000000000000';
// NOW is Tuesday 24 November 2026, 11:00 in Paris: a task from Tuesday, reminded at 11:00, is due.
const WATERING: CalendarTaskBody = {
    ...MEDICINE,
    title: 'Arroser les plantes',
    audience: 'PARTNER',
    anchorOn: TUESDAY,
    reminderAt: '11:00',
};
const push = (endpoint: string, ownerId: string, title: string) => ({
    endpoint,
    ownerId,
    kind: REMINDER,
    title,
    detail: null,
    path: WebRouterEnum.AGENDA,
});

describe('Feature: the scheduled task reminds whoever does a task (R21)', () => {
    const messaging = new MessagingTestApp();

    beforeAll(() => messaging.start());
    afterAll(() => messaging.stop());
    beforeEach(async () => {
        await messaging.reset();
        await messaging.subscribe(PARTNER_A, PHONE_OF_A);
        await messaging.subscribe(PARTNER_B, PHONE_OF_B);
        await messaging.subscribe(PARTNER_B, TABLET_OF_B);
        await messaging.subscribe(STRANGER, PHONE_OF_STRANGER);
    });

    const createdTaskId = async (userId: string, body: CalendarTaskBody) =>
        CalendarTaskResponseSchema.parse(
            (
                await messaging
                    .as(userId)
                    .post(ApiRouterEnum.CALENDAR_TASK_CREATE, body)
            ).body,
        ).calendarTaskId;
    // The gestures on a task tell the other partner (decision 0081): relayed and forgotten before the reminder.
    const gesturesRelayed = async () => {
        await messaging.relay();
        messaging.pushSender.reset();
    };
    const remindThenRelay = async () => {
        await messaging.get(CalendarTaskReminderScheduler).tick();
        await messaging.relay();
    };
    const storedTask = (id: string) =>
        messaging.prisma.current.calendarTask.findFirstOrThrow({
            where: { coupleId: COUPLE_ID, id },
        });

    it('rings the phones of « Toi » with the title, once, then marks the outbox published', async () => {
        const id = await createdTaskId(PARTNER_A, WATERING);
        await gesturesRelayed();
        await remindThenRelay();
        await remindThenRelay();
        expect(messaging.pushSender.sent).toEqual([
            push(PHONE_OF_B, PARTNER_B, WATERING.title),
            push(TABLET_OF_B, PARTNER_B, WATERING.title),
        ]);
        await expect(storedTask(id)).resolves.toMatchObject({
            lastRemindedOn: new Date(`${TUESDAY}T00:00:00.000Z`),
            version: 2,
            updatedAt: NOW,
        });
        expect(await readAgendaEvents(messaging.prisma, id)).toEqual([
            expect.objectContaining({
                eventName: CalendarTaskCreatedEvent.EVENT_NAME,
                published: true,
            }),
            expect.objectContaining({
                eventName: CalendarTaskReminderDueEvent.EVENT_NAME,
                userId: BY_THE_APP,
                version: 2,
                published: true,
                eventData: {
                    ownerId: PARTNER_A,
                    audience: 'PARTNER',
                    visibility: 'SHARED',
                    title: WATERING.title,
                },
            }),
        ]);
    });

    it('rings both partners for « Nous deux », and the author alone for a private task', async () => {
        await createdTaskId(PARTNER_A, { ...WATERING, audience: 'BOTH' });
        await createdTaskId(PARTNER_B, {
            ...PRIVATE_CREAM,
            anchorOn: TUESDAY,
            reminderAt: '10:30',
        });
        await gesturesRelayed();
        await remindThenRelay();
        expect(messaging.pushSender.sent).toEqual(
            expect.arrayContaining([
                push(PHONE_OF_A, PARTNER_A, WATERING.title),
                push(PHONE_OF_B, PARTNER_B, WATERING.title),
                push(TABLET_OF_B, PARTNER_B, WATERING.title),
                push(PHONE_OF_B, PARTNER_B, PRIVATE_CREAM.title),
                push(TABLET_OF_B, PARTNER_B, PRIVATE_CREAM.title),
            ]),
        );
        expect(messaging.pushSender.sent).toHaveLength(5);
    });

    it('rings nobody before its hour, for an occurrence checked, or for a past one', async () => {
        const later = await createdTaskId(PARTNER_A, {
            ...WATERING,
            reminderAt: '11:01',
        });
        const checked = await createdTaskId(PARTNER_A, WATERING);
        await messaging
            .as(PARTNER_B)
            .put(
                ApiRouterEnum.CALENDAR_TASK_CHECK.replace(
                    ':calendarTaskId',
                    checked,
                ).replace(':scheduledOn', TUESDAY),
                { doneOn: TUESDAY },
            );
        await createdTaskId(PARTNER_A, { ...WATERING, anchorOn: MONDAY });
        await gesturesRelayed();
        await remindThenRelay();
        expect(messaging.pushSender.sent).toEqual([]);
        await expect(storedTask(later)).resolves.toMatchObject({
            lastRemindedOn: null,
        });
    });

    it('rings again on the next day the task falls', async () => {
        await createdTaskId(PARTNER_A, WATERING);
        await gesturesRelayed();
        await remindThenRelay();
        messaging.clock.setNow(
            new Date(NOW.getTime() + 3 * MILLISECONDS_PER_DAY),
        );
        await remindThenRelay();
        expect(messaging.pushSender.sent).toHaveLength(4);
    });
});
