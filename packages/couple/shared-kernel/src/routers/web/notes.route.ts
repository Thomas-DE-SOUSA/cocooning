import type { RouteGroup } from '../route-group';

export const NotesRouteEnum = {
    NOTE_EDITOR: '/notes/:noteId',
    // R10: `space` is a NoteSpaceEnum value; the optional query `folderId` opens one of its folders.
    NOTE_SPACE: '/spaces/:space',
    // R28: the Lists tab, the optional query `section` picking Courses or Tâches (decision 0058); hidden from the PWA since
    // decision 0063, its pages redirect to the Wishlist tab.
    NOTE_LISTS: '/lists',
    NOTE_LIST: '/lists/:noteId',
} as const satisfies RouteGroup;
