import { ApiErrorCodeEnum } from '@cocooning/couple-client-business-logic/shared';
import { NotificationCategoryEnum } from '@cocooning/couple-shared-kernel/enums';
import { fail, ok } from '@cocooning/shared-kernel/utils';
import { presentNotificationPreferencesCard } from './notification-preferences-card.presenter';

describe('Feature: R18, the rows of the card « Me prévenir quand ton âme sœur… »', () => {
    it('keeps the order of the API and gives each category its emoji', () => {
        expect(
            presentNotificationPreferencesCard(
                ok({
                    items: [
                        {
                            category: NotificationCategoryEnum.MESSAGES,
                            enabled: true,
                        },
                        {
                            category: NotificationCategoryEnum.GROCERIES,
                            enabled: false,
                        },
                    ],
                }),
            ),
        ).toEqual({
            step: 'LIST',
            rows: [
                { category: 'MESSAGES', emoji: '💬', enabled: true },
                { category: 'GROCERIES', emoji: '🛒', enabled: false },
            ],
        });
    });

    it('keeps the refusal of the API for the notice of the card', () => {
        const error = {
            code: ApiErrorCodeEnum.NETWORK_ERROR,
            message: 'Unreachable',
            backendCode: null,
        };

        expect(presentNotificationPreferencesCard(fail(error))).toEqual({
            step: 'UNAVAILABLE',
            error,
        });
    });
});
