import type { ChangeEvent, RefObject } from 'react';
import type { OutingPhotoChoice } from './outing-sheet.view-model';

// The photo of a sheet as its field shows it, and what the field may do with it (R3, R6, R12).
export type OutingPhotoField = {
    readonly choice: OutingPhotoChoice;
    readonly inputRef: RefObject<HTMLInputElement | null>;
    readonly onPick: () => void;
    readonly onFile: (event: ChangeEvent<HTMLInputElement>) => void;
    readonly onRemove: () => void;
};
