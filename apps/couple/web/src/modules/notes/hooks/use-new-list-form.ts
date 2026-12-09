import {
    createNoteListFormSchema,
    type NoteListForm,
    type NoteListFormInput,
} from '@cocooning/couple-client-business-logic/notes';
import {
    NoteListKindEnum,
    NoteSpaceEnum,
} from '@cocooning/couple-shared-kernel/enums';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { NOTE_LISTS_NAMESPACE } from '../data/note-lists-i18n-namespaces';

// R26: a new list, shared by default; the emoji stays optional (decision 0031). Decision 0077: every list of the tab
// has the kind TASKS, the API keeps the field.
export function useNewListForm() {
    const { t } = useTranslation(NOTE_LISTS_NAMESPACE);
    const schema = useMemo(() => createNoteListFormSchema(t), [t]);
    return useForm<NoteListFormInput, unknown, NoteListForm>({
        resolver: zodResolver(schema),
        defaultValues: {
            kind: NoteListKindEnum.TASKS,
            space: NoteSpaceEnum.SHARED,
            title: '',
            emoji: '',
        },
        mode: 'onSubmit',
        reValidateMode: 'onChange',
    });
}
