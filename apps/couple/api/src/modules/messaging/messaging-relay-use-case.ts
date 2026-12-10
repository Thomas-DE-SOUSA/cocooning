import type { FactoryProvider } from '@nestjs/common';
import {
    NotificationDigestRepository,
    NotificationDigestService,
    NotificationPreferenceRepository,
    OutboxEventRepository,
    PairedCoupleProvider,
    PushNotificationSender,
    PushNotificationService,
    pushNotificationsOf,
    PushSubscriptionRepository,
    RelayOutboxEventsUseCase,
} from '@cocooning/couple-server-business-logic/messaging';
import { DateTimeProvider, UnitOfWork } from '@cocooning/shared-kernel/ports';

// R10: the oldest events of the outboxes one relay tick handles; the rest waits for the next tick.
export const OUTBOX_RELAY_BATCH_SIZE = 50;

export type PushPorts = {
    readonly digests: NotificationDigestRepository;
    readonly pairedCouples: PairedCoupleProvider;
    readonly subscriptions: PushSubscriptionRepository;
    readonly preferences: NotificationPreferenceRepository;
    readonly sender: PushNotificationSender;
};

type RelayPorts = PushPorts & {
    readonly outbox: OutboxEventRepository;
    readonly unitOfWork: UnitOfWork;
    readonly clock: DateTimeProvider;
};

// Domain services are created inline (decision 0005); the planner is the single table pushNotificationsOf.
export const pushNotificationServiceOf = (
    ports: PushPorts,
): PushNotificationService =>
    new PushNotificationService(
        pushNotificationsOf,
        new NotificationDigestService(ports.digests, ports.pairedCouples),
        ports.subscriptions,
        ports.preferences,
        ports.sender,
    );

const relayOf = (ports: RelayPorts): RelayOutboxEventsUseCase =>
    new RelayOutboxEventsUseCase(
        ports.outbox,
        pushNotificationServiceOf(ports),
        ports.unitOfWork,
        ports.clock,
        OUTBOX_RELAY_BATCH_SIZE,
    );

// R10, R16, R18: the outbox relay, its digests and the settings of the partners.
export const relayUseCase: FactoryProvider<RelayOutboxEventsUseCase> = {
    provide: RelayOutboxEventsUseCase,
    inject: [
        OutboxEventRepository,
        NotificationDigestRepository,
        PairedCoupleProvider,
        PushSubscriptionRepository,
        NotificationPreferenceRepository,
        PushNotificationSender,
        UnitOfWork,
        DateTimeProvider,
    ],
    useFactory: (
        outbox: OutboxEventRepository,
        digests: NotificationDigestRepository,
        pairedCouples: PairedCoupleProvider,
        subscriptions: PushSubscriptionRepository,
        preferences: NotificationPreferenceRepository,
        sender: PushNotificationSender,
        unitOfWork: UnitOfWork,
        clock: DateTimeProvider,
    ) =>
        relayOf({
            outbox,
            digests,
            pairedCouples,
            subscriptions,
            preferences,
            sender,
            unitOfWork,
            clock,
        }),
};
