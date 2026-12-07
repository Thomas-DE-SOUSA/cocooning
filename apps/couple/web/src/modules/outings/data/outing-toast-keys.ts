import type { OutingCommand } from '../view-models/outing-command.view-model';

// Keys of the outings namespace: the short confirmation of each command on a date, and the title of its failure toast.
export const OUTING_DONE_KEYS: Readonly<Record<OutingCommand, string>> = {
    DELETE: 'toast.deleted',
    REVISIT: 'toast.revisited',
};

export const OUTING_FAILURE_KEYS: Readonly<Record<OutingCommand, string>> = {
    DELETE: 'toast.deleteFailed',
    REVISIT: 'toast.revisitFailed',
};
