import {
    AROUND_ME_REFUSED,
    toAroundMeState,
} from '@cocooning/couple-client-business-logic/outings';
import { act, renderHook } from '@testing-library/react';
import { FakeAroundMeExplanationGateway } from '../gateways/fake/fake-around-me-explanation.gateway';
import { FakePhonePositionGateway } from '../gateways/fake/fake-phone-position.gateway';
import { useAroundMe } from './use-around-me';

const HERE = toAroundMeState(48.87, 2.35);

function renderAroundMe() {
    const phone = new FakePhonePositionGateway();
    const explanation = new FakeAroundMeExplanationGateway();
    const { result } = renderHook(() => useAroundMe(phone, explanation));
    return { phone, explanation, result };
}

describe('Feature: « Autour de moi » asks the phone for its position (R16, R17)', () => {
    it('explains first, the first time, without asking the phone', () => {
        const { phone, result } = renderAroundMe();

        act(() => result.current.locate());

        expect(result.current.isExplaining).toBe(true);
        expect(result.current.state).toEqual({ status: 'NOT_ASKED' });
        expect(phone.calls).toEqual([]);
    });

    it('asks once the explanation is read, remembers it, and keeps the position', async () => {
        const { phone, explanation, result } = renderAroundMe();
        act(() => result.current.locate());

        act(() => result.current.continueAfterExplanation());
        expect(result.current.state).toEqual({ status: 'ASKING' });
        await act(async () => phone.answer(HERE));

        expect(result.current.isExplaining).toBe(false);
        expect(explanation.wasExplained()).toBe(true);
        expect(result.current.state).toEqual({
            status: 'GRANTED',
            position: { latitude: 48.87, longitude: 2.35 },
        });
    });

    it('asks straight away once explained before', async () => {
        const { phone, explanation, result } = renderAroundMe();
        explanation.givenExplained();
        phone.givenAnswer(AROUND_ME_REFUSED);

        await act(async () => result.current.locate());

        expect(result.current.isExplaining).toBe(false);
        expect(result.current.state).toEqual({ status: 'REFUSED' });
    });

    it('asks nothing when the partner says « Pas maintenant »', () => {
        const { phone, explanation, result } = renderAroundMe();
        act(() => result.current.locate());

        act(() => result.current.dismissExplanation());

        expect(result.current.isExplaining).toBe(false);
        expect(explanation.wasExplained()).toBe(false);
        expect(phone.calls).toEqual([]);
    });

    it('forgets the position when the chip is removed, even one that arrives late', async () => {
        const { phone, explanation, result } = renderAroundMe();
        explanation.givenExplained();
        act(() => result.current.locate());

        act(() => result.current.stop());
        await act(async () => phone.answer(HERE));

        expect(result.current.state).toEqual({ status: 'NOT_ASKED' });
    });
});
