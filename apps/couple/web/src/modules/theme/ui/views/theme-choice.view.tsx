'use client';

import { cn } from '@cocooning/design-system';
import { type LucideIcon, Monitor, Moon, Sun } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import {
    type ThemePreference,
    ThemePreferenceEnum,
} from '@/shared/application/theme/theme-preference';
import { THEME_NAMESPACE } from '../../data/theme-i18n-namespace';

type Props = {
    readonly preference: ThemePreference;
    readonly isPending: boolean;
    readonly onChoose: (preference: ThemePreference) => void;
};

const ICONS: Readonly<Record<ThemePreference, LucideIcon>> = {
    [ThemePreferenceEnum.SYSTEM]: Monitor,
    [ThemePreferenceEnum.LIGHT]: Sun,
    [ThemePreferenceEnum.DARK]: Moon,
};

// Decision 0072: « Auto », « Clair », « Sombre » in one segment, the chosen one filled with the accent.
export function ThemeChoiceView({ preference, isPending, onChoose }: Props) {
    const { t } = useTranslation(THEME_NAMESPACE);
    return (
        <div
            role="radiogroup"
            aria-label={t('card.title')}
            aria-busy={isPending}
            className="grid grid-cols-3 gap-1 rounded-[14px] border border-border bg-background p-1"
        >
            {Object.values(ThemePreferenceEnum).map((option) => {
                const isChecked = option === preference;
                const Icon = ICONS[option];
                return (
                    <button
                        key={option}
                        type="button"
                        role="radio"
                        aria-checked={isChecked}
                        disabled={isPending}
                        onClick={() => onChoose(option)}
                        className={cn(
                            'flex h-11 min-w-0 items-center justify-center gap-1.5 rounded-[10px] text-sm focus-visible:outline-2 focus-visible:outline-ring disabled:opacity-70',
                            isChecked
                                ? 'bg-primary font-bold text-primary-foreground'
                                : 'font-medium text-foreground',
                        )}
                    >
                        <Icon
                            aria-hidden
                            className="size-4"
                        />
                        {t(`choice.${option}`)}
                    </button>
                );
            })}
        </div>
    );
}
