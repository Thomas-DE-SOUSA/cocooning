import {
    CheckCalendarTaskUseCase,
    CreateCalendarEventUseCase,
    CreateCalendarLabelUseCase,
    CreateCalendarTaskUseCase,
    DeleteCalendarEventUseCase,
    DeleteCalendarLabelUseCase,
    DeleteCalendarTaskUseCase,
    EditCalendarEventUseCase,
    EditCalendarLabelUseCase,
    EditCalendarTaskUseCase,
    GetCalendarEventUseCase,
    ListCalendarEventsUseCase,
    ListCalendarLabelsUseCase,
    ListCalendarTasksUseCase,
    MakeCalendarEventPrivateUseCase,
    ShareCalendarEventUseCase,
    UncheckCalendarTaskUseCase,
} from '@cocooning/couple-client-business-logic/agenda';
import { createCoupleHttpConfig } from '../couple-http-config';
import type { SessionTokenProvider } from '../session/session-headers';
import { resolveAgendaEndpoints } from './endpoints/agenda.endpoints';
import { resolveCalendarLabelsEndpoints } from './endpoints/calendar-labels.endpoints';
import { resolveCalendarTasksEndpoints } from './endpoints/calendar-tasks.endpoints';
import { ApiAgendaGateway } from './gateways/api-agenda.gateway';
import { ApiCalendarLabelsGateway } from './gateways/api-calendar-labels.gateway';
import { ApiCalendarTasksGateway } from './gateways/api-calendar-tasks.gateway';

export type AgendaModule = {
    readonly listCalendarEvents: ListCalendarEventsUseCase;
    readonly getCalendarEvent: GetCalendarEventUseCase;
    readonly createCalendarEvent: CreateCalendarEventUseCase;
    readonly editCalendarEvent: EditCalendarEventUseCase;
    readonly shareCalendarEvent: ShareCalendarEventUseCase;
    readonly makeCalendarEventPrivate: MakeCalendarEventPrivateUseCase;
    readonly deleteCalendarEvent: DeleteCalendarEventUseCase;
    readonly listCalendarLabels: ListCalendarLabelsUseCase;
    readonly createCalendarLabel: CreateCalendarLabelUseCase;
    readonly editCalendarLabel: EditCalendarLabelUseCase;
    readonly deleteCalendarLabel: DeleteCalendarLabelUseCase;
    readonly listCalendarTasks: ListCalendarTasksUseCase;
    readonly createCalendarTask: CreateCalendarTaskUseCase;
    readonly editCalendarTask: EditCalendarTaskUseCase;
    readonly deleteCalendarTask: DeleteCalendarTaskUseCase;
    readonly checkCalendarTask: CheckCalendarTaskUseCase;
    readonly uncheckCalendarTask: UncheckCalendarTaskUseCase;
};

// The gateways stay inside; getSessionToken is only called when a use case runs (decision 0036).
export function createAgendaModule(
    apiBaseUrl: string,
    timeoutMs: number,
    getSessionToken: SessionTokenProvider,
): AgendaModule {
    const httpConfig = createCoupleHttpConfig(timeoutMs);
    const gateway = new ApiAgendaGateway(
        resolveAgendaEndpoints(apiBaseUrl),
        httpConfig,
        getSessionToken,
    );
    const labels = new ApiCalendarLabelsGateway(
        resolveCalendarLabelsEndpoints(apiBaseUrl),
        httpConfig,
        getSessionToken,
    );
    const tasks = new ApiCalendarTasksGateway(
        resolveCalendarTasksEndpoints(apiBaseUrl),
        httpConfig,
        getSessionToken,
    );
    return {
        listCalendarEvents: new ListCalendarEventsUseCase(gateway),
        getCalendarEvent: new GetCalendarEventUseCase(gateway),
        createCalendarEvent: new CreateCalendarEventUseCase(gateway),
        editCalendarEvent: new EditCalendarEventUseCase(gateway),
        shareCalendarEvent: new ShareCalendarEventUseCase(gateway),
        makeCalendarEventPrivate: new MakeCalendarEventPrivateUseCase(gateway),
        deleteCalendarEvent: new DeleteCalendarEventUseCase(gateway),
        listCalendarLabels: new ListCalendarLabelsUseCase(labels),
        createCalendarLabel: new CreateCalendarLabelUseCase(labels),
        editCalendarLabel: new EditCalendarLabelUseCase(labels),
        deleteCalendarLabel: new DeleteCalendarLabelUseCase(labels),
        listCalendarTasks: new ListCalendarTasksUseCase(tasks),
        createCalendarTask: new CreateCalendarTaskUseCase(tasks),
        editCalendarTask: new EditCalendarTaskUseCase(tasks),
        deleteCalendarTask: new DeleteCalendarTaskUseCase(tasks),
        checkCalendarTask: new CheckCalendarTaskUseCase(tasks),
        uncheckCalendarTask: new UncheckCalendarTaskUseCase(tasks),
    };
}
