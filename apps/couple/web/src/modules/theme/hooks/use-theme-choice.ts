import type { ApiError } from '@cocooning/couple-client-business-logic/shared';
import { useCallback, useTransition } from 'react';
import type { ThemePreference } from '@/shared/application/theme/theme-preference';
import type { ThemePreferenceGateway } from '../gateways/ports/theme-preference.gateway';

type Options = {
    readonly gateway: ThemePreferenceGateway;
    readonly onChosen: () => void;
    readonly onChooseFailed: (error: ApiError) => void;
};

export function useThemeChoice({ gateway, onChosen, onChooseFailed }: Options) {
    const [isPending, startTransition] = useTransition();
    const choose = useCallback(
        (preference: ThemePreference) =>
            startTransition(async () => {
                const result = await gateway.choose(preference);
                if (result.success) {
                    onChosen();
                    return;
                }
                onChooseFailed(result.error);
            }),
        [gateway, onChosen, onChooseFailed],
    );
    return { choose, isPending };
}
