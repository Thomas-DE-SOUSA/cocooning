'use client';

import {
    type ViewerAudience,
    ViewerAudienceEnum,
} from '@cocooning/couple-client-business-logic/agenda';
import { cn, FieldError } from '@cocooning/design-system';
import { useTranslation } from 'react-i18next';
import { AGENDA_NAMESPACE } from '../../data/agenda-i18n-namespaces';

type Props = {
    readonly idPrefix: string;
    readonly legend: string;
    readonly value: ViewerAudience;
    readonly error: string | null;
    readonly onChoose: (audience: ViewerAudience) => void;
};

const AUDIENCES = Object.values(ViewerAudienceEnum);

// R11: "Moi", "Toi" or "Nous deux" for the partner who fills the form, three radios of 44 px; an event says "Pour qui",
// a task "Qui la fait".
export function AudienceRadioGroup({
    idPrefix,
    legend,
    value,
    error,
    onChoose,
}: Props) {
    const { t } = useTranslation(AGENDA_NAMESPACE);
    const legendId = `${idPrefix}-audience-legend`;
    const errorId = `${idPrefix}-audience-error`;
    return (
        <fieldset className="flex flex-col gap-2">
            <legend
                id={legendId}
                className="pb-2 text-sm font-medium"
            >
                {legend}
            </legend>
            <div
                role="radiogroup"
                aria-labelledby={legendId}
                aria-describedby={errorId}
                className="grid grid-cols-3 gap-1 rounded-xl border border-border bg-background p-1"
            >
                {AUDIENCES.map((audience) => {
                    const isChecked = value === audience;
                    return (
                        <button
                            key={audience}
                            type="button"
                            role="radio"
                            aria-checked={isChecked}
                            onClick={() => onChoose(audience)}
                            className={cn(
                                'h-11 rounded-lg text-base focus-visible:outline-2 focus-visible:outline-ring',
                                isChecked
                                    ? 'bg-primary font-bold text-primary-foreground'
                                    : 'font-medium',
                            )}
                        >
                            {t(`form.audience.options.${audience}`)}
                        </button>
                    );
                })}
            </div>
            <FieldError id={errorId}>{error}</FieldError>
        </fieldset>
    );
}
