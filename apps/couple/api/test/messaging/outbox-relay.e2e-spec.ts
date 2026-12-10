import { CalendarEventResponseSchema } from '@cocooning/couple-contract/agenda';
import { NoteResponseSchema } from '@cocooning/couple-contract/notes';
import { OutingLabelResponseSchema } from '@cocooning/couple-contract/outings';
import { WishResponseSchema } from '@cocooning/couple-contract/wishlist';
import {
    CalendarEventVisibilityEnum,
    PushNotificationKindEnum,
} from '@cocooning/couple-shared-kernel/enums';
import {
    readAgendaEvents,
    readMessagingEvents,
    readNoteEvents,
    readOutingEvents,
    readPushSubscriptions,
    readWishlistEvents,
} from '@cocooning/couple-e2e-shared/fixtures';
import { PushDeliveryOutcomeEnum } from '@cocooning/couple-server-business-logic/messaging';
import {
    ApiRouterEnum,
    WebRouterEnum,
} from '@cocooning/couple-shared-kernel/routers';
import { MessagingTestApp } from './messaging-test-app';
import {
    COUPLE_ID,
    PARTNER_A,
    PARTNER_B,
    STRANGER,
} from './messaging-test-data';
import {
    PHONE_OF_A,
    PHONE_OF_B,
    PHONE_OF_STRANGER,
    TABLET_OF_B,
} from './push-test-data';

const PATH_OF_KIND: Readonly<Record<string, string>> = {
    MESSAGE_RECEIVED: WebRouterEnum.MESSAGES,
    PHOTO_PROMPT_ISSUED: WebRouterEnum.MESSAGES,
    CALENDAR_EVENT_ADDED: WebRouterEnum.AGENDA,
    WISH_SET_ASIDE: WebRouterEnum.WISHLIST,
    WISH_AVAILABLE_AGAIN: WebRouterEnum.WISHLIST,
    WISH_WITHDRAWN: WebRouterEnum.WISHLIST,
};
const push = (
    endpoint: string,
    ownerId: string,
    kind: string,
    path = PATH_OF_KIND[kind],
    title: string | null = null,
    detail: unknown = null,
) => ({ endpoint, ownerId, kind, title, detail, path });
const calendarEvent = (visibility: string) => ({
    title: 'Dîner chez Lou',
    description: null,
    startsOn: '2026-11-28',
    endsOn: null,
    startsAt: null,
    endsAt: null,
    audience: 'OWNER',
    labelId: null,
    visibility,
});

describe('Feature: the outbox relay sends the notifications (R10, decision 0021)', () => {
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

    describe('Scenario: R10 of messaging, I send a word', () => {
        it('rings the phones of the other partner only, then marks the event published', async () => {
            const id = await messaging.sentFlashMessageId(PARTNER_A);
            await messaging.relay();
            const kind = PushNotificationKindEnum.MESSAGE_RECEIVED;
            expect(messaging.pushSender.sent).toEqual([
                push(PHONE_OF_B, PARTNER_B, kind),
                push(TABLET_OF_B, PARTNER_B, kind),
            ]);
            expect(await readMessagingEvents(messaging.prisma, id)).toEqual([
                expect.objectContaining({ published: true }),
            ]);
        });

        it('sends once when two relays run at once (FOR UPDATE SKIP LOCKED)', async () => {
            await messaging.sentFlashMessageId(PARTNER_A);
            await messaging.relayTwiceAtOnce();
            expect(messaging.pushSender.sent).toHaveLength(2);
        });

        it('never sends the same event twice', async () => {
            await messaging.sentFlashMessageId(PARTNER_A);
            await messaging.relay();
            await messaging.relay();
            expect(messaging.pushSender.sent).toHaveLength(2);
        });
    });

    describe('Scenario: R10 of messaging, the photo prompt is issued', () => {
        it('rings the phones of both partners of each couple', async () => {
            await messaging.issuedPhotoPromptId();
            await messaging.relay();
            const kind = PushNotificationKindEnum.PHOTO_PROMPT_ISSUED;
            expect(messaging.pushSender.sent).toEqual([
                push(PHONE_OF_A, PARTNER_A, kind),
                push(PHONE_OF_B, PARTNER_B, kind),
                push(TABLET_OF_B, PARTNER_B, kind),
                push(PHONE_OF_STRANGER, STRANGER, kind),
            ]);
        });
    });

    describe('Scenario: R10 of agenda, a calendar event', () => {
        const create = (visibility: string) =>
            messaging
                .as(PARTNER_B)
                .post(
                    ApiRouterEnum.CALENDAR_EVENT_CREATE,
                    calendarEvent(visibility),
                );

        const createdId = async (visibility: string) =>
            CalendarEventResponseSchema.parse((await create(visibility)).body)
                .calendarEventId;

        it('rings the other partner for a shared event, by its title and its day', async () => {
            const id = await createdId(CalendarEventVisibilityEnum.SHARED);
            await messaging.relay();
            expect(messaging.pushSender.sent).toEqual([
                push(
                    PHONE_OF_A,
                    PARTNER_A,
                    PushNotificationKindEnum.CALENDAR_EVENT_ADDED,
                    '/agenda?day=2026-11-28',
                    'Dîner chez Lou',
                    { day: '2026-11-28' },
                ),
            ]);
            expect(await readAgendaEvents(messaging.prisma, id)).toEqual([
                expect.objectContaining({ published: true }),
            ]);
        });

        it('rings nobody for an event "rien que pour moi", but marks it published', async () => {
            const id = await createdId(CalendarEventVisibilityEnum.PRIVATE);
            await messaging.relay();
            expect(messaging.pushSender.sent).toEqual([]);
            expect(await readAgendaEvents(messaging.prisma, id)).toEqual([
                expect.objectContaining({ published: true }),
            ]);
        });
    });

    describe('Scenario: R9 of notes, a note', () => {
        const toB = (noteId: string) =>
            [PHONE_OF_B, TABLET_OF_B].map((endpoint) =>
                push(
                    endpoint,
                    PARTNER_B,
                    PushNotificationKindEnum.NOTE_SHARED,
                    WebRouterEnum.NOTE_LIST.replace(':noteId', noteId),
                    'Courses',
                ),
            );
        const noteRoute = (route: string, id: string) =>
            route.replace(':noteId', id);

        it('rings the other partner for a note shared at creation (R2), never for one made private', async () => {
            const created = await messaging
                .as(PARTNER_A)
                .post(ApiRouterEnum.NOTE_CREATE, { title: 'Courses' });
            const id = NoteResponseSchema.parse(created.body).noteId;
            await messaging.relay();
            expect(messaging.pushSender.sent).toEqual(toB(id));
            await messaging
                .as(PARTNER_A)
                .post(noteRoute(ApiRouterEnum.NOTE_MAKE_PRIVATE, id));
            await messaging.relay();
            expect(messaging.pushSender.sent).toEqual(toB(id));
            await messaging
                .as(PARTNER_A)
                .post(noteRoute(ApiRouterEnum.NOTE_SHARE, id));
            await messaging.relay();
            expect(messaging.pushSender.sent).toEqual([...toB(id), ...toB(id)]);
            expect(
                (await readNoteEvents(messaging.prisma, id)).map(
                    (e) => e.published,
                ),
            ).toEqual([true, true, true]);
        });
    });

    describe('Scenario: R10 to R12 of wishlist, a wish the other partner claimed', () => {
        const wishRoute = (route: string, id: string) =>
            route.replace(':wishId', id);
        const toB = (kind: string, path = PATH_OF_KIND[kind]) => [
            push(PHONE_OF_B, PARTNER_B, kind, path, 'Écharpe'),
            push(TABLET_OF_B, PARTNER_B, kind, path, 'Écharpe'),
        ];
        const added = (id: string) =>
            toB(
                PushNotificationKindEnum.WISH_ADDED,
                WebRouterEnum.WISH.replace(':wishId', id),
            );
        const createdWishId = async () =>
            WishResponseSchema.parse(
                (
                    await messaging
                        .as(PARTNER_A)
                        .post(ApiRouterEnum.WISH_CREATE, {
                            title: 'Écharpe',
                            priceCents: null,
                            size: null,
                            shoeSize: null,
                            color: null,
                            link: null,
                            note: null,
                            desireLevel: 'MEDIUM',
                            labelId: null,
                        })
                ).body,
            ).wishId;
        const act = (route: string, id: string) =>
            messaging.as(PARTNER_A).post(wishRoute(route, id));

        it('rings the claimer, never the author, when the wish is set aside, restored and withdrawn', async () => {
            const id = await createdWishId();
            await messaging
                .as(PARTNER_B)
                .post(wishRoute(ApiRouterEnum.WISH_CLAIM, id));
            await act(ApiRouterEnum.WISH_SET_ASIDE, id);
            await messaging.relay();
            expect(messaging.pushSender.sent).toEqual([
                ...added(id),
                ...toB(PushNotificationKindEnum.WISH_SET_ASIDE),
            ]);
            await act(ApiRouterEnum.WISH_RESTORE, id);
            await messaging
                .as(PARTNER_A)
                .delete(wishRoute(ApiRouterEnum.WISH_DELETE, id));
            await messaging.relay();
            expect(messaging.pushSender.sent).toEqual([
                ...added(id),
                ...toB(PushNotificationKindEnum.WISH_SET_ASIDE),
                ...toB(PushNotificationKindEnum.WISH_AVAILABLE_AGAIN),
                ...toB(PushNotificationKindEnum.WISH_WITHDRAWN),
            ]);
            expect(
                (await readWishlistEvents(messaging.prisma, id)).map(
                    (e) => e.published,
                ),
            ).toEqual([true, true, true, true]);
        });

        it('tells the other partner of the wish added, but nobody of a set aside nobody claimed', async () => {
            const id = await createdWishId();
            await act(ApiRouterEnum.WISH_SET_ASIDE, id);
            await act(ApiRouterEnum.WISH_RESTORE, id);
            await messaging.relay();
            expect(messaging.pushSender.sent).toEqual(added(id));
            expect(
                (await readWishlistEvents(messaging.prisma, id)).map(
                    (e) => e.published,
                ),
            ).toEqual([true, true, true]);
        });
    });

    describe('Scenario: decision 0081, the outings outbox is read too', () => {
        it('marks an event of the dates published, without ringing anyone: no rule of the dates notifies yet', async () => {
            const created = await messaging
                .as(PARTNER_A)
                .post(ApiRouterEnum.OUTING_LABEL_CREATE, {
                    name: 'Concert',
                    color: 'OCHRE',
                });
            const id = OutingLabelResponseSchema.parse(
                created.body,
            ).outingLabelId;
            await messaging.relay();
            expect(messaging.pushSender.sent).toEqual([]);
            expect(
                (await readOutingEvents(messaging.prisma, id)).map(
                    (e) => e.published,
                ),
            ).toEqual([true]);
        });
    });

    describe('Scenario: R11, the push service no longer knows a phone', () => {
        it('forgets the phone answered 410, keeps the others', async () => {
            messaging.pushSender.willAnswer(
                TABLET_OF_B,
                PushDeliveryOutcomeEnum.GONE,
            );
            await messaging.sentFlashMessageId(PARTNER_A);
            await messaging.relay();
            expect(
                (await readPushSubscriptions(messaging.prisma, COUPLE_ID)).map(
                    ({ endpoint }) => endpoint,
                ),
            ).toEqual([PHONE_OF_A, PHONE_OF_B]);
        });
    });
});
