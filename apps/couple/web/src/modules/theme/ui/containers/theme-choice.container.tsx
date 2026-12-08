'use client';

import { toast } from '@cocooning/design-system';
import { useRouter } from 'next/navigation';
import { useTranslation } from 'react-i18next';
import { describeApiResultError } from '@/shared/application/api-result/describe-api-result-error';
import type { ThemePreference } from '@/shared/application/theme/theme-preference';
import { THEME_NAMESPACE } from '../../data/theme-i18n-namespace';
import { themePreferenceGateway } from '../../gateways';
import { useThemeChoice } from '../../hooks/use-theme-choice';
import { ThemeChoiceView } from '../views/theme-choice.view';

type Props = { readonly preference: ThemePreference };

// Decision 0072: the theme of this phone, in « Nous »; the page is read again so the root layout sets the new theme.
export function ThemeChoiceContainer({ preference }: Props) {
    const { t } = useTranslation(THEME_NAMESPACE);
    const router = useRouter();
    const { choose, isPending } = useThemeChoice({
        gateway: themePreferenceGateway,
        onChosen: () => router.refresh(),
        onChooseFailed: (error) =>
            toast.error(t('toast.chooseFailed'), {
                description: describeApiResultError(error, t),
            }),
    });
    return (
        <ThemeChoiceView
            preference={preference}
            isPending={isPending}
            onChoose={choose}
        />
    );
}
