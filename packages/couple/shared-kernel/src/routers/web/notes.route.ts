import type { RouteGroup } from '../route-group';

export const NotesRouteEnum = {
    NOTE_EDITOR: '/notes/:noteId',
    // R10: `space` is a NoteSpaceEnum value; the optional query `folderId` opens one of its folders.
    NOTE_SPACE: '/spaces/:space',
    // The Lists tab (decision 0077): the groceries, then « Nos listes », each list opened in the notes editor.
    NOTE_LISTS: '/lists',
    NOTE_LIST: '/lists/:noteId',
} as const satisfies RouteGroup;
