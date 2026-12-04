'use client';

import { wishHeartCount } from '@cocooning/couple-client-business-logic/wishlist';
import { WishDesireLevelEnum } from '@cocooning/couple-shared-kernel/enums';
import { cn } from '@cocooning/design-system';
import { Controller } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { WISHLIST_NAMESPACE } from '../../data/wishlist-i18n-namespace';
import type { WishFormState } from '../../view-models/wish-form-state.view-model';
import { WishHearts } from './wish-hearts';

const LEVELS = [
    WishDesireLevelEnum.HIGH,
    WishDesireLevelEnum.MEDIUM,
    WishDesireLevelEnum.LOW,
] as const;
const LEGEND_ID = 'wish-desire-level-legend';

type Props = {
    readonly form: WishFormState;
    readonly legend: string;
    // The prefix of the level names in the wishlist namespace (`levels` or `ideas.levels`).
    readonly levelsKey: string;
};

// R4, R14: « Coup de cœur », « Très envie », « Petite envie » for a wish, « Coup de cœur », « Beaucoup », « Un peu » for an
// idea, each with its hearts; the chosen one is filled in the accent.
export function WishDesireLevelPicker({ form, legend, levelsKey }: Props) {
    const { t } = useTranslation(WISHLIST_NAMESPACE);
    return (
        <fieldset className="flex flex-col gap-1.5">
            <legend
                id={LEGEND_ID}
                className="pb-1.5 text-sm font-semibold text-muted-foreground"
            >
                {legend}
            </legend>
            <Controller
                control={form.control}
                name="desireLevel"
                render={({ field }) => (
                    <div
                        role="radiogroup"
                        aria-labelledby={LEGEND_ID}
                        className="grid grid-cols-3 gap-1 rounded-xl border border-border bg-card p-1"
                    >
                        {LEVELS.map((level) => {
                            const isChecked = field.value === level;
                            return (
                                <button
                                    key={level}
                                    type="button"
                                    role="radio"
                                    aria-checked={isChecked}
                                    onClick={() => field.onChange(level)}
                                    className={cn(
                                        'flex h-13 flex-col items-center justify-center gap-0.5 rounded-lg text-sm focus-visible:outline-2 focus-visible:outline-ring',
                                        isChecked
                                            ? 'bg-primary font-bold text-primary-foreground'
                                            : 'font-medium text-foreground',
                                    )}
                                >
                                    <WishHearts
                                        count={wishHeartCount(level)}
                                        label={null}
                                        className="[&_svg]:size-3"
                                    />
                                    {t(`${levelsKey}.${level}`)}
                                </button>
                            );
                        })}
                    </div>
                )}
            />
        </fieldset>
    );
}
