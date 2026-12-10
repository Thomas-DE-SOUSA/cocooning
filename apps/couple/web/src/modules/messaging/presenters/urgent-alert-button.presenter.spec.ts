import {
    presentUrgentAlertButton,
    urgentAlertDeliveryKeyOf,
} from './urgent-alert-button.presenter';

describe('Feature: the button Urgence (R19, R20)', () => {
    it.each([
        ['ready', false, 0, { step: 'READY' }],
        ['sending', true, 0, { step: 'SENDING' }],
        ['sending, even with seconds left', true, 4, { step: 'SENDING' }],
        ['waiting', false, 7, { step: 'WAITING', secondsLeft: 7 }],
    ])('is %s', (_label, isSending, secondsLeft, button) => {
        expect(presentUrgentAlertButton(isSending, secondsLeft)).toEqual(
            button,
        );
    });

    it.each([
        [0, 'urgentAlert.sent.none'],
        [1, 'urgentAlert.sent.reached'],
        [2, 'urgentAlert.sent.reached'],
    ])('says what %i phone(s) reached means', (deliveredCount, key) => {
        expect(urgentAlertDeliveryKeyOf(deliveredCount)).toBe(key);
    });
});
