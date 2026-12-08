import {
    AROUND_ME_ASKING,
    AROUND_ME_NOT_ASKED,
    type AroundMeState,
    AroundMeStatusEnum,
} from '@cocooning/couple-client-business-logic/outings';
import { useState } from 'react';
import type { AroundMeExplanationGateway } from '../gateways/ports/around-me-explanation.gateway';
import type { PhonePositionGateway } from '../gateways/ports/phone-position.gateway';

// R16, R17: « Autour de moi ». The first time, a sheet says why before the phone asks; the position then lives in this
// state only, and removing the chip forgets it.
export function useAroundMe(
    phonePosition: PhonePositionGateway,
    explanation: AroundMeExplanationGateway,
) {
    const [state, setState] = useState<AroundMeState>(AROUND_ME_NOT_ASKED);
    const [isExplaining, setIsExplaining] = useState(false);
    const ask = async () => {
        setState(AROUND_ME_ASKING);
        const answer = await phonePosition.locate();
        // Removed while the phone was answering: the answer is dropped.
        setState((current) =>
            current.status === AroundMeStatusEnum.ASKING ? answer : current,
        );
    };
    return {
        state,
        isExplaining,
        locate: () => {
            if (explanation.wasExplained()) {
                void ask();
                return;
            }
            setIsExplaining(true);
        },
        continueAfterExplanation: () => {
            explanation.rememberExplained();
            setIsExplaining(false);
            void ask();
        },
        dismissExplanation: () => setIsExplaining(false),
        stop: () => setState(AROUND_ME_NOT_ASKED),
    };
}
