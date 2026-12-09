import { TaskItem } from '@tiptap/extension-list';
import { TaskItemAttributeEnum } from '../data/task-item-attributes';

const KEPT_IN_DOCUMENT = {
    default: null,
    keepOnSplit: false,
    rendered: false,
} as const;

// Who checked a line and its stable id, written by the list page of decision 0059, belong to the node, or
// y-prosemirror would drop them when the list is edited as a note.
export const NoteTaskItem = TaskItem.extend({
    addAttributes() {
        return {
            ...this.parent?.(),
            [TaskItemAttributeEnum.CHECKED_BY]: KEPT_IN_DOCUMENT,
            [TaskItemAttributeEnum.LINE_ID]: KEPT_IN_DOCUMENT,
        };
    },
});
