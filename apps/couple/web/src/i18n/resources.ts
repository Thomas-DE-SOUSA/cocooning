import type { Locale } from './config';
import frAgendaCalendar from './locales/fr/agenda/calendar.json';
import frAgendaLabels from './locales/fr/agenda/labels.json';
import frAgendaTasks from './locales/fr/agenda/tasks.json';
import frPassword from './locales/fr/authentication/password.json';
import frSignIn from './locales/fr/authentication/sign-in.json';
import frSignOut from './locales/fr/authentication/sign-out.json';
import frGeneric from './locales/fr/generic.json';
import frGroceriesLists from './locales/fr/groceries/lists.json';
import frMessagingMessages from './locales/fr/messaging/messages.json';
import frMessagingPreferences from './locales/fr/messaging/preferences.json';
import frMessagingPush from './locales/fr/messaging/push.json';
import frNotesCard from './locales/fr/notes/card.json';
import frNotesList from './locales/fr/notes/list.json';
import frNotesLists from './locales/fr/notes/lists.json';
import frNotesNote from './locales/fr/notes/note.json';
import frNotesSpace from './locales/fr/notes/space.json';
import frOutingsDates from './locales/fr/outings/dates.json';
import frPairingCouple from './locales/fr/pairing/couple.json';
import frThemeChoice from './locales/fr/theme/choice.json';
import frWishlistWishes from './locales/fr/wishlist/wishes.json';

export const RESOURCES = {
    fr: {
        'generic': frGeneric,
        'authentication/sign-in': frSignIn,
        'authentication/sign-out': frSignOut,
        'authentication/password': frPassword,
        'pairing/couple': frPairingCouple,
        'notes/list': frNotesList,
        'notes/note': frNotesNote,
        'notes/space': frNotesSpace,
        'notes/card': frNotesCard,
        'notes/lists': frNotesLists,
        'agenda/calendar': frAgendaCalendar,
        'agenda/labels': frAgendaLabels,
        'agenda/tasks': frAgendaTasks,
        'messaging/messages': frMessagingMessages,
        'messaging/push': frMessagingPush,
        'messaging/preferences': frMessagingPreferences,
        'wishlist/wishes': frWishlistWishes,
        'outings/dates': frOutingsDates,
        'groceries/lists': frGroceriesLists,
        'theme/choice': frThemeChoice,
    },
} as const satisfies Record<Locale, Record<string, object>>;

export type Namespace = keyof (typeof RESOURCES)['fr'];
