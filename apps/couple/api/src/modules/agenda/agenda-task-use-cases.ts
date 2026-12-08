import {
    CalendarTaskReminderService,
    CheckCalendarTaskUseCase,
    CreateCalendarTaskUseCase,
    DeleteCalendarTaskUseCase,
    EditCalendarTaskUseCase,
    ListCalendarTasksUseCase,
    RemindCalendarTasksUseCase,
    UncheckCalendarTaskUseCase,
} from '@cocooning/couple-server-business-logic/agenda';
import { agendaUseCase } from './agenda-use-case.factory';

const taskMutation = <T>(
    token: new (
        ...args: ConstructorParameters<typeof EditCalendarTaskUseCase>
    ) => T,
) =>
    agendaUseCase(
        token,
        (d) =>
            new token(
                d.taskRepository,
                d.taskPreconditions,
                d.clock,
                d.publishing,
            ),
    );

// The tasks that fall every N days and their reminder (R15 to R21, decision 0076).
export const TASK_USE_CASES = [
    agendaUseCase(
        ListCalendarTasksUseCase,
        (d) => new ListCalendarTasksUseCase(d.taskRepository, d.clock),
    ),
    agendaUseCase(
        CreateCalendarTaskUseCase,
        (d) =>
            new CreateCalendarTaskUseCase(
                d.taskRepository,
                d.clock,
                d.publishing,
            ),
    ),
    taskMutation(EditCalendarTaskUseCase),
    taskMutation(DeleteCalendarTaskUseCase),
    taskMutation(CheckCalendarTaskUseCase),
    taskMutation(UncheckCalendarTaskUseCase),
    agendaUseCase(
        RemindCalendarTasksUseCase,
        (d) =>
            new RemindCalendarTasksUseCase(
                d.taskRepository,
                new CalendarTaskReminderService(d.taskRepository),
                d.clock,
                d.publishing,
            ),
    ),
];
