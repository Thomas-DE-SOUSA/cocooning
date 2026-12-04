'use client';

import type { WishForm } from '@cocooning/couple-client-business-logic/wishlist';
import { Button, DrawerContent, Spinner } from '@cocooning/design-system';
import type { ChangeEvent, RefObject } from 'react';
import { useTranslation } from 'react-i18next';
import { WISHLIST_NAMESPACE } from '../../data/wishlist-i18n-namespace';
import type { WishFormState } from '../../view-models/wish-form-state.view-model';
import type { WishLabelItem } from '../../view-models/wish-label.view-model';
import type {
    SheetKeys,
    WishPhotoChoice,
} from '../../view-models/wish-sheet.view-model';
import { SheetHeader } from '../components/sheet-header';
import { WishDesireLevelPicker } from '../components/wish-desire-level-picker';
import { WishDetailsFields } from '../components/wish-details-fields';
import { WishLabelChips } from '../components/wish-label-chips';
import { WishLinkField } from '../components/wish-link-field';
import { WishNoteField } from '../components/wish-note-field';
import { WishPhotoField } from '../components/wish-photo-field';

type Props = {
    // The words of a wish or of an idea (R14).
    readonly keys: SheetKeys;
    readonly isEdition: boolean;
    readonly form: WishFormState;
    // The labels of a wish (R6); null on an idea, which has none (decision 0066).
    readonly labelPicker: {
        readonly labels: readonly WishLabelItem[];
        readonly onNewLabel: () => void;
    } | null;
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
    readonly onCancel: () => void;
    readonly onSubmit: (form: WishForm) => void;
};

// « Nouvelle envie », « Nouvelle idée » or mine to edit (R2 to R6, R14): photo, link and « Remplir », details, level,
// label of a wish, note. The fields scroll above a footer that keeps the save button in sight (decision 0063); the
// sheet adds the safe area under it.
export function WishSheetView({ form, keys, ...props }: Props) {
    const { t } = useTranslation(WISHLIST_NAMESPACE);
    const submit = props.isEdition
        ? { label: t('sheet.save'), pending: t('sheet.saving') }
        : { label: t(keys.create), pending: t('sheet.creating') };
    return (
        <DrawerContent>
            <SheetHeader
                title={t(props.isEdition ? keys.editTitle : keys.createTitle)}
                description={t(keys.description)}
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
                        {...props.photo}
                        previewAlt={t(keys.photoPreview)}
                        fromLinkHint={t(keys.photoFromLink)}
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
                    <WishDesireLevelPicker
                        form={form}
                        legend={t(keys.levelLegend)}
                        levelsKey={keys.levels}
                    />
                    {props.labelPicker === null ? null : (
                        <WishLabelChips
                            form={form}
                            labels={props.labelPicker.labels}
                            onNewLabel={props.labelPicker.onNewLabel}
                        />
                    )}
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
                            <Spinner aria-label={submit.pending} />
                        ) : (
                            submit.label
                        )}
                    </Button>
                </div>
            </form>
        </DrawerContent>
    );
}
