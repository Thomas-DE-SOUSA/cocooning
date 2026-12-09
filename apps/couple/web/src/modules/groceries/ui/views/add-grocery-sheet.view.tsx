'use client';

import type { GrocerySuggestions } from '@cocooning/couple-client-business-logic/groceries';
import {
    Button,
    DrawerDescription,
    DrawerHeader,
    DrawerTitle,
    Input,
    Label,
} from '@cocooning/design-system';
import { Plus } from 'lucide-react';
import type { Ref } from 'react';
import { useTranslation } from 'react-i18next';
import { GROCERIES_NAMESPACE } from '../../data/groceries-i18n-namespace';
import { GrocerySuggestionRow } from '../components/grocery-suggestion-row';

type Props = {
    readonly text: string;
    readonly suggestions: GrocerySuggestions;
    readonly inputRef: Ref<HTMLInputElement>;
    readonly onTextChange: (text: string) => void;
    readonly onMarkMissing: (productId: string) => void;
    readonly onNewProduct: (name: string) => void;
    readonly onClose: () => void;
};

// R6: typing proposes the products of the couple; a name nobody has opens « Nouveau produit ». The sheet stays open
// after « Il manque », the field emptied, to add several products in a row.
export function AddGrocerySheetView({ inputRef, ...props }: Props) {
    const { t } = useTranslation(GROCERIES_NAMESPACE);
    const { suggestions, newProductName } = props.suggestions;
    return (
        <>
            <DrawerHeader className="justify-between px-5">
                <DrawerTitle>{t('add.title')}</DrawerTitle>
                <Button
                    variant="ghost"
                    className="px-3 text-muted-foreground"
                    onClick={props.onClose}
                >
                    {t('add.close')}
                </Button>
            </DrawerHeader>
            <DrawerDescription className="sr-only">
                {t('add.description')}
            </DrawerDescription>
            <div className="flex flex-col gap-3 overflow-y-auto px-5 pb-6">
                <Label
                    htmlFor="grocery-search"
                    className="sr-only"
                >
                    {t('add.search')}
                </Label>
                <Input
                    id="grocery-search"
                    ref={inputRef}
                    autoFocus
                    autoComplete="off"
                    enterKeyHint="search"
                    placeholder={t('add.placeholder')}
                    value={props.text}
                    onChange={(event) => props.onTextChange(event.target.value)}
                />
                <ul className="flex flex-col">
                    {suggestions.map((suggestion) => (
                        <GrocerySuggestionRow
                            key={suggestion.productId}
                            suggestion={suggestion}
                            onMarkMissing={props.onMarkMissing}
                        />
                    ))}
                </ul>
                {newProductName === null ? null : (
                    <button
                        type="button"
                        onClick={() => props.onNewProduct(newProductName)}
                        className="flex min-h-14 items-center gap-3 rounded-2xl border-2 border-dashed border-primary/50 px-4 py-2 text-left"
                    >
                        <Plus
                            aria-hidden="true"
                            className="size-5 shrink-0 text-primary"
                        />
                        <span className="flex flex-col">
                            <span className="font-semibold text-primary">
                                {t('add.newProduct', { name: newProductName })}
                            </span>
                            <span className="text-sm text-muted-foreground">
                                {t('add.newProductHint')}
                            </span>
                        </span>
                    </button>
                )}
            </div>
        </>
    );
}
