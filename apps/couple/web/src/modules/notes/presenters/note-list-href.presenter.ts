import { resolveRoute } from '@cocooning/client-infrastructure/shared/http';
import { WebRouterEnum } from '@cocooning/couple-shared-kernel/routers';

const SAME_ORIGIN = '';

// /lists/:noteId: one of « Nos listes », opened in the editor of the notes (decision 0077).
export const noteListHref = (noteId: string): string =>
    resolveRoute(SAME_ORIGIN, WebRouterEnum.NOTE_LIST, { noteId });
