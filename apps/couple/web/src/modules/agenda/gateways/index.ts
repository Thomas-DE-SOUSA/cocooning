import { agendaCalendarEventCreateAction } from '../actions/agenda-calendar-event-create.action';
import { agendaCalendarEventDeleteAction } from '../actions/agenda-calendar-event-delete.action';
import { agendaCalendarEventEditAction } from '../actions/agenda-calendar-event-edit.action';
import { agendaCalendarEventMakePrivateAction } from '../actions/agenda-calendar-event-make-private.action';
import { agendaCalendarEventShareAction } from '../actions/agenda-calendar-event-share.action';
import { agendaCalendarLabelCreateAction } from '../actions/agenda-calendar-label-create.action';
import { agendaCalendarLabelDeleteAction } from '../actions/agenda-calendar-label-delete.action';
import { agendaCalendarLabelEditAction } from '../actions/agenda-calendar-label-edit.action';
import { agendaCalendarTaskCheckAction } from '../actions/agenda-calendar-task-check.action';
import { agendaCalendarTaskCreateAction } from '../actions/agenda-calendar-task-create.action';
import { agendaCalendarTaskDeleteAction } from '../actions/agenda-calendar-task-delete.action';
import { agendaCalendarTaskEditAction } from '../actions/agenda-calendar-task-edit.action';
import { agendaCalendarTaskUncheckAction } from '../actions/agenda-calendar-task-uncheck.action';
import type { CalendarEventCommandGateway } from './ports/calendar-event-command.gateway';
import type { CalendarLabelCommandGateway } from './ports/calendar-label-command.gateway';
import type { CalendarTaskCommandGateway } from './ports/calendar-task-command.gateway';
import { ServerActionCalendarEventCommandGateway } from './server-action/server-action-calendar-event-command.gateway';
import { ServerActionCalendarLabelCommandGateway } from './server-action/server-action-calendar-label-command.gateway';
import { ServerActionCalendarTaskCommandGateway } from './server-action/server-action-calendar-task-command.gateway';

export const calendarEventCommandGateway: CalendarEventCommandGateway =
    new ServerActionCalendarEventCommandGateway({
        createCalendarEvent: agendaCalendarEventCreateAction,
        editCalendarEvent: agendaCalendarEventEditAction,
        shareCalendarEvent: agendaCalendarEventShareAction,
        makeCalendarEventPrivate: agendaCalendarEventMakePrivateAction,
        deleteCalendarEvent: agendaCalendarEventDeleteAction,
    });

export const calendarLabelCommandGateway: CalendarLabelCommandGateway =
    new ServerActionCalendarLabelCommandGateway({
        createCalendarLabel: agendaCalendarLabelCreateAction,
        editCalendarLabel: agendaCalendarLabelEditAction,
        deleteCalendarLabel: agendaCalendarLabelDeleteAction,
    });

export const calendarTaskCommandGateway: CalendarTaskCommandGateway =
    new ServerActionCalendarTaskCommandGateway({
        createCalendarTask: agendaCalendarTaskCreateAction,
        editCalendarTask: agendaCalendarTaskEditAction,
        deleteCalendarTask: agendaCalendarTaskDeleteAction,
        checkCalendarTask: agendaCalendarTaskCheckAction,
        uncheckCalendarTask: agendaCalendarTaskUncheckAction,
    });
