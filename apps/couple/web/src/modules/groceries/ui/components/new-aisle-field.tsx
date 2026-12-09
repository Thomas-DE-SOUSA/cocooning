'use client';

import {
    Button,
    FieldError,
    Input,
    Label,
    Spinner,
} from '@cocooning/design-system';
import type { KeyboardEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { GROCERIES_NAMESPACE } from '../../data/groceries-i18n-namespace';
import type { NewGroceryAisleSlot } from '../../view-models/grocery-aisle-choice.view-model';

type Props = { readonly slot: NewGroceryAisleSlot };

// R8: the name of a new aisle typed inside the product form; no form of its own (forms do not nest), Enter creates it.
export function NewAisleField({ slot }: Props) {
    const { t } = useTranslation(GROCERIES_NAMESPACE);
    const create = slot.form.handleSubmit(slot.onCreate);
    const error = slot.form.formState.errors.name?.message ?? null;
    const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
        if (event.key !== 'Enter') return;
        event.preventDefault();
        void create();
    };
    return (
        <div className="flex flex-col gap-2 rounded-xl border border-dashed border-border p-3">
            <Label htmlFor="new-grocery-aisle">{t('newAisle.name')}</Label>
            <Input
                id="new-grocery-aisle"
                autoFocus
                autoComplete="off"
                enterKeyHint="done"
                aria-invalid={error !== null}
                aria-describedby="new-grocery-aisle-error"
                onKeyDown={onKeyDown}
                {...slot.form.register('name')}
            />
            <FieldError id="new-grocery-aisle-error">{error}</FieldError>
            <div className="flex justify-end gap-2">
                <Button
                    variant="ghost"
                    onClick={slot.onCancel}
                >
                    {t('newAisle.cancel')}
                </Button>
                <Button
                    variant="outline"
                    disabled={slot.isPending}
                    aria-busy={slot.isPending}
                    onClick={() => void create()}
                >
                    {slot.isPending ? (
                        <Spinner aria-label={t('newAisle.creating')} />
                    ) : (
                        t('newAisle.create')
                    )}
                </Button>
            </div>
        </div>
    );
}
