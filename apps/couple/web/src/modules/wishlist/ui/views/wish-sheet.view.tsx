'use client';

import type { WishForm } from '@cocooning/couple-client-business-logic/wishlist';
import { Button, DrawerContent, Spinner } from '@cocooning/design-system';
import type { ChangeEvent, RefObject } from 'react';
import { useTranslation } from 'react-i18next';
import { WISHLIST_NAMESPACE } from '../../data/wishlist-i18n-namespace';
import type { WishFormState } from '../../view-models/wish-form-state.view-model';
import type { WishLabelItem } from '../../view-models/wish-label.view-model';
import type { WishPhotoChoice } from '../../view-models/wish-sheet.view-model';
import { SheetHeader } from '../components/sheet-header';
import { WishDesireLevelPicker } from '../components/wish-desire-level-picker';
import { WishDetailsFields } from '../components/wish-details-fields';
import { WishLabelChips } from '../components/wish-label-chips';
import { WishLinkField } from '../components/wish-link-field';
import { WishNoteField } from '../components/wish-note-field';
import { WishPhotoField } from '../components/wish-photo-field';

type Props = {
    readonly isEdition: boolean;
    readonly form: WishFormState;
    readonly labels: readonly WishLabelItem[];
    readonly photo: {
        readonly choice: WishPhotoChoice;
        readonly inputRef: RefObject<HTMLInputElement | null>;
        readonly onPick: () => void;
        readonly onFile: (event: ChangeEvent<HTMLInputElement>) => void;
        readonly onRemove: () => void;
    };
    readonly isFilling: boolean;
    readonly isSaving: boolean;
    readonly onFill: () => void;
    readonly onNewLabel: () => void;
    readonly onCancel: () => void;
    readonly onSubmit: (form: WishForm) => void;
};

const KEYS = {
    create: {
        title: 'sheet.createTitle',
        submit: 'sheet.create',
        pending: 'sheet.creating',
    },
    edit: {
        title: 'sheet.editTitle',
        submit: 'sheet.save',
        pending: 'sheet.saving',
    },
} as const;

// « Nouvelle envie » or my wish to edit (R2 to R6): photo, link and « Remplir », details, level, label, note. The fields
// scroll above a footer that keeps the save button in sight (decision 0063); the sheet adds the safe area under it.
export function WishSheetView({ form, ...props }: Props) {
    const { t } = useTranslation(WISHLIST_NAMESPACE);
    const keys = KEYS[props.isEdition ? 'edit' : 'create'];
    return (
        <DrawerContent>
            <SheetHeader
                title={t(keys.title)}
                description={t('sheet.description')}
                cancelLabel={t('sheet.cancel')}
                onCancel={props.onCancel}
            />
            <form
                method="post"
                noValidate
                onSubmit={form.handleSubmit(props.onSubmit)}
                className="flex min-h-0 flex-1 flex-col"
            >
                <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto px-4 pt-1 pb-4">
                    <WishPhotoField
                        choice={props.photo.choice}
                        inputRef={props.photo.inputRef}
                        onPick={props.photo.onPick}
                        onFile={props.photo.onFile}
                        onRemove={props.photo.onRemove}
                    />
                    <WishLinkField
                        label={t('form.link.label')}
                        fillLabel={t('fill.label')}
                        fillingLabel={t('fill.filling')}
                        registration={form.register('link')}
                        error={form.formState.errors.link?.message ?? null}
                        isFilling={props.isFilling}
                        onFill={props.onFill}
                    />
                    <WishDetailsFields form={form} />
                    <WishDesireLevelPicker form={form} />
                    <WishLabelChips
                        form={form}
                        labels={props.labels}
                        onNewLabel={props.onNewLabel}
                    />
                    <WishNoteField form={form} />
                </div>
                <div className="shrink-0 border-t border-border bg-card px-4 pt-3 pb-3">
                    <Button
                        type="submit"
                        className="h-14 w-full rounded-xl text-[17px] font-bold"
                        disabled={props.isSaving}
                        aria-busy={props.isSaving}
                    >
                        {props.isSaving ? (
                            <Spinner aria-label={t(keys.pending)} />
                        ) : (
                            t(keys.submit)
                        )}
                    </Button>
                </div>
            </form>
        </DrawerContent>
    );
}
