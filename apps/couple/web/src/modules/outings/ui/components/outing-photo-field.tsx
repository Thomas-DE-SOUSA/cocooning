'use client';

import { Button } from '@cocooning/design-system';
import { Camera, Link2 } from 'lucide-react';
import Image from 'next/image';
import { useTranslation } from 'react-i18next';
import { OUTINGS_NAMESPACE } from '../../data/outings-i18n-namespace';
import type { OutingPhotoField as Field } from '../../view-models/outing-photo-field.view-model';
import { OutingPhotoChoiceEnum } from '../../view-models/outing-sheet.view-model';

type Props = Field & {
    readonly addLabel: string;
    // null in « On l'a fait », where the photo only comes from the phone.
    readonly hint: string | null;
};

// R3, R6, R12: a photo picked on the phone, or the image « Remplir » found (not shown: the site would see who looks).
export function OutingPhotoField({
    choice,
    inputRef,
    onPick,
    onFile,
    onRemove,
    ...props
}: Props) {
    const { t } = useTranslation(OUTINGS_NAMESPACE);
    const src =
        choice.kind === OutingPhotoChoiceEnum.FILE
            ? choice.previewUrl
            : choice.kind === OutingPhotoChoiceEnum.CURRENT
              ? choice.src
              : null;
    return (
        <>
            <input
                ref={inputRef}
                type="file"
                accept="image/*"
                className="sr-only"
                tabIndex={-1}
                aria-hidden
                onChange={onFile}
            />
            {choice.kind === OutingPhotoChoiceEnum.NONE ? (
                <button
                    type="button"
                    onClick={onPick}
                    className="flex min-h-16 flex-col items-center justify-center gap-1 rounded-2xl border-2 border-dashed border-input bg-card py-2 text-foreground focus-visible:outline-2 focus-visible:outline-ring"
                >
                    <Camera
                        aria-hidden
                        className="size-6"
                        strokeWidth={1.8}
                    />
                    <span className="font-semibold">{props.addLabel}</span>
                    {props.hint === null ? null : (
                        <span className="text-sm text-muted-foreground">
                            {props.hint}
                        </span>
                    )}
                </button>
            ) : (
                <div className="flex items-center gap-3 rounded-2xl border border-border bg-card p-2.5">
                    <span className="relative flex size-16 flex-none items-center justify-center overflow-hidden rounded-xl bg-secondary text-secondary-foreground">
                        {src === null ? (
                            <Link2
                                aria-hidden
                                className="size-6"
                            />
                        ) : (
                            <Image
                                src={src}
                                alt={t('photo.preview')}
                                fill
                                unoptimized
                                sizes="64px"
                                className="object-cover"
                            />
                        )}
                    </span>
                    <span className="flex min-w-0 flex-1 flex-col gap-1">
                        {choice.kind === OutingPhotoChoiceEnum.LINK ? (
                            <span className="text-sm text-muted-foreground">
                                {t('photo.fromLink')}
                            </span>
                        ) : null}
                        <span className="flex flex-wrap gap-1">
                            <Button
                                variant="ghost"
                                className="px-2 text-primary"
                                onClick={onPick}
                            >
                                {t('photo.change')}
                            </Button>
                            <Button
                                variant="ghost"
                                className="px-2 text-muted-foreground"
                                onClick={onRemove}
                            >
                                {t('photo.remove')}
                            </Button>
                        </span>
                    </span>
                </div>
            )}
        </>
    );
}
