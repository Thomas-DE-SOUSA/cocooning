'use client';

import { Button } from '@cocooning/design-system';
import { Camera, Link2 } from 'lucide-react';
import Image from 'next/image';
import type { ChangeEvent, RefObject } from 'react';
import { useTranslation } from 'react-i18next';
import { WISHLIST_NAMESPACE } from '../../data/wishlist-i18n-namespace';
import {
    type WishPhotoChoice,
    WishPhotoChoiceEnum,
} from '../../view-models/wish-sheet.view-model';

type Props = {
    readonly choice: WishPhotoChoice;
    readonly inputRef: RefObject<HTMLInputElement | null>;
    readonly onPick: () => void;
    readonly onFile: (event: ChangeEvent<HTMLInputElement>) => void;
    readonly onRemove: () => void;
    // Worded for a wish or an idea (R2, R14).
    readonly previewAlt: string;
    readonly fromLinkHint: string;
};

// R2, R3: a photo picked on the phone, or the image « Remplir » found (not shown: the shop would see who looks, decision 0061).
export function WishPhotoField({
    choice,
    inputRef,
    onPick,
    onFile,
    onRemove,
    previewAlt,
    fromLinkHint,
}: Props) {
    const { t } = useTranslation(WISHLIST_NAMESPACE);
    const src =
        choice.kind === WishPhotoChoiceEnum.FILE
            ? choice.previewUrl
            : choice.kind === WishPhotoChoiceEnum.CURRENT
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
            {choice.kind === WishPhotoChoiceEnum.NONE ? (
                <button
                    type="button"
                    onClick={onPick}
                    className="flex h-21 flex-col items-center justify-center gap-1 rounded-2xl border-2 border-dashed border-input bg-card text-foreground focus-visible:outline-2 focus-visible:outline-ring"
                >
                    <Camera
                        aria-hidden
                        className="size-7"
                        strokeWidth={1.8}
                    />
                    <span className="font-semibold">{t('photo.add')}</span>
                    <span className="text-sm text-muted-foreground">
                        {t('photo.hint')}
                    </span>
                </button>
            ) : (
                <div className="flex items-center gap-3 rounded-2xl border border-border bg-card p-2.5">
                    {src === null ? (
                        <span className="flex size-18 flex-none items-center justify-center rounded-xl bg-secondary text-secondary-foreground">
                            <Link2
                                aria-hidden
                                className="size-7"
                            />
                        </span>
                    ) : (
                        <span className="relative size-18 flex-none overflow-hidden rounded-xl">
                            <Image
                                src={src}
                                alt={previewAlt}
                                fill
                                unoptimized
                                sizes="72px"
                                className="object-cover"
                            />
                        </span>
                    )}
                    <span className="flex min-w-0 flex-1 flex-col gap-1">
                        {choice.kind === WishPhotoChoiceEnum.LINK ? (
                            <span className="text-sm text-muted-foreground">
                                {fromLinkHint}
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
