'use client';

import { WebRouterEnum } from '@cocooning/couple-shared-kernel/routers';
import { noteListCommandGateway } from '../../gateways';
import { useNewListForm } from '../../hooks/use-new-list-form';
import { useNoteListCommands } from '../../hooks/use-note-list-commands';
import { useNoteListFeedback } from '../../hooks/use-note-list-feedback';
import { NoteListCommandEnum } from '../../view-models/note-list-command.view-model';
import { NewListSheetView } from '../views/new-list-sheet.view';

type Props = { readonly onClose: () => void };

// R26: a list of « Nos listes », created then opened to write its first lines.
export function NewListSheetContainer({ onClose }: Props) {
    const form = useNewListForm();
    const commands = useNoteListCommands({
        gateway: noteListCommandGateway,
        ...useNoteListFeedback(onClose, WebRouterEnum.NOTE_LISTS),
    });
    return (
        <NewListSheetView
            form={form}
            isPending={commands.pending === NoteListCommandEnum.CREATE_LIST}
            isBusy={commands.isBusy}
            onCreate={commands.createList}
        />
    );
}
