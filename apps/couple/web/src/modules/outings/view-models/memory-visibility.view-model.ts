import type { OutingVisibility } from '@cocooning/couple-shared-kernel/enums';

// R13: on one of my dates, « On l'a fait » asks whether the memory stays mine alone or becomes ours.
export type MemoryVisibilityChoice = {
    readonly value: OutingVisibility;
    readonly onChoose: (visibility: OutingVisibility) => void;
};
