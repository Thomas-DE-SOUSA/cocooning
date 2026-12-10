import { NotificationPreferenceParamsRequestSchema } from './notification-preference-params.request';
import { SetNotificationPreferenceRequestSchema } from './set-notification-preference.request';

describe('Feature: switch a category of notification (R18)', () => {
    it('accepts each of the six categories in the path', () => {
        expect(
            [
                'MESSAGES',
                'AGENDA',
                'WISHLIST',
                'OUTINGS',
                'GROCERIES',
                'NOTES',
            ].map(
                (category) =>
                    NotificationPreferenceParamsRequestSchema.safeParse({
                        category,
                    }).success,
            ),
        ).toEqual([true, true, true, true, true, true]);
    });

    it.each(['PHOTO_PROMPT', 'messages', ''])(
        'rejects the category %p',
        (category) => {
            expect(
                NotificationPreferenceParamsRequestSchema.safeParse({
                    category,
                }).success,
            ).toBe(false);
        },
    );

    it('accepts enabled true or false', () => {
        expect(
            SetNotificationPreferenceRequestSchema.parse({ enabled: false }),
        ).toEqual({ enabled: false });
    });

    it.each([{}, { enabled: 'false' }, { enabled: null }])(
        'rejects the body %p',
        (body) => {
            expect(
                SetNotificationPreferenceRequestSchema.safeParse(body).success,
            ).toBe(false);
        },
    );
});
