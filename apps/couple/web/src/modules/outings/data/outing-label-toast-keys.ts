import type { OutingLabelCommand } from '../view-models/outing-label-sheet.view-model';

// Keys of the outings namespace: the confirmation of each label command, and the title of its failure toast.
export const OUTING_LABEL_DONE_KEYS: Readonly<
    Record<OutingLabelCommand, string>
> = {
    CREATE: 'toast.labelCreated',
    EDIT: 'toast.labelSaved',
    DELETE: 'toast.labelDeleted',
};

export const OUTING_LABEL_FAILURE_KEYS: Readonly<
    Record<OutingLabelCommand, string>
> = {
    CREATE: 'toast.labelCreateFailed',
    EDIT: 'toast.labelSaveFailed',
    DELETE: 'toast.labelDeleteFailed',
};
