// The attributes a line of a checklist carries in the Yjs document, as Tiptap writes it (`use-note-editor.ts`) and as
// the API counts it (R28, `YjsNoteChecklistReader`): taskItem[checked, checkedBy, lineId]. Lists written by the page of
// decision 0059 carry checkedBy and lineId; the editor keeps them so that nothing is lost when such a list is edited.
export const TaskItemAttributeEnum = {
    CHECKED: 'checked',
    CHECKED_BY: 'checkedBy',
    LINE_ID: 'lineId',
} as const;
