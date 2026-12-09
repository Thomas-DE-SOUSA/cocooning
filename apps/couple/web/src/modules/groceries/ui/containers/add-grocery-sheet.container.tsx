'use client';

import { suggestGroceryProducts } from '@cocooning/couple-client-business-logic/groceries';
import type { GroceryListResponse } from '@cocooning/couple-contract/groceries';
import { useMemo, useRef, useState } from 'react';
import { AddGrocerySheetView } from '../views/add-grocery-sheet.view';

type Props = {
    readonly list: GroceryListResponse;
    readonly onMarkMissing: (productId: string) => void;
    readonly onNewProduct: (name: string) => void;
    readonly onClose: () => void;
};

// R6: « Il manque » marks the product at once (optimistic, like a touch on its row), empties the field and gives it the
// focus back, so that several products go in a row without closing the sheet.
export function AddGrocerySheetContainer(props: Props) {
    const [text, setText] = useState('');
    const inputRef = useRef<HTMLInputElement>(null);
    const suggestions = useMemo(
        () => suggestGroceryProducts(props.list, text),
        [props.list, text],
    );
    return (
        <AddGrocerySheetView
            text={text}
            suggestions={suggestions}
            inputRef={inputRef}
            onTextChange={setText}
            onMarkMissing={(productId) => {
                props.onMarkMissing(productId);
                setText('');
                inputRef.current?.focus();
            }}
            onNewProduct={props.onNewProduct}
            onClose={props.onClose}
        />
    );
}
