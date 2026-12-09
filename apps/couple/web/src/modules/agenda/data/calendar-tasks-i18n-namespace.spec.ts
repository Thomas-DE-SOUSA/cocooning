import { ApiErrorCodeEnum } from '@cocooning/couple-client-business-logic/shared';
import { flattenLocale } from '@/i18n/__tests__/flatten-locale';
import { I18N_CONFIG } from '@/i18n/config';
import { RESOURCES } from '@/i18n/resources';
import {
    CALENDAR_TASK_DONE_KEYS,
    CALENDAR_TASK_FAILURE_KEYS,
} from './calendar-task-toast-keys';
import {
    CALENDAR_TASKS_NAMESPACE,
    CALENDAR_TASKS_SCREEN_ERROR_CODES,
} from './calendar-tasks-i18n-namespace';

const prefixed = (prefix: string, keys: readonly string[]) =>
    keys.map((key) => `${prefix}.${key}`);

const REQUIRED_KEYS = [
    ...prefixed('section', ['title', 'count']),
    ...prefixed('row', [
        'check',
        'everyDay',
        'everyNDays',
        'withReminder',
        'lateYesterday',
        'lateOn',
        'doneBy.ME',
        'doneBy.YOU',
    ]),
    ...prefixed('catchUp', [
        'title',
        'lateYesterday',
        'lateOn',
        'yesterday',
        'scheduledDay',
        'today',
        'checking',
        'shift',
    ]),
    ...prefixed('kind', ['label', 'EVENT', 'TASK']),
    ...prefixed('sheet', [
        'createTitle',
        'editTitle',
        'description',
        'cancel',
        'create',
        'creating',
        'save',
        'saving',
        'delete',
        'confirmDelete',
        'confirmDeletePrivate',
        'deleting',
        'keep',
    ]),
    ...prefixed('deletion', ['title', 'description', 'descriptionPrivate']),
    ...prefixed('form', [
        'title.label',
        'title.errors.required',
        'title.errors.tooLong',
        'audience.label',
        'audience.errors.required',
        'audience.errors.privateNotForMe',
        'isPrivate.label',
        'isPrivate.hint',
        'interval.label',
        'interval.everyDay',
        'interval.everyNDays',
        'interval.moreOften',
        'interval.lessOften',
        'interval.errors.required',
        'interval.errors.outOfRange',
        'moment.startsOn',
        'moment.endsOn',
        'moment.noEnd',
        'moment.clearEndsOn',
        'moment.errors.startsOnRequired',
        'moment.errors.dayInvalid',
        'moment.errors.hourInvalid',
        'moment.errors.endsOnBeforeStartsOn',
        'reminder.label',
        'reminder.hint',
        'reminder.at',
        'reminder.errors.required',
        'nextOccurrences',
    ]),
    ...Object.values(CALENDAR_TASK_DONE_KEYS).flatMap((key) =>
        key === null ? [] : [key],
    ),
    ...Object.values(CALENDAR_TASK_FAILURE_KEYS),
    ...[
        ...CALENDAR_TASKS_SCREEN_ERROR_CODES,
        ...Object.values(ApiErrorCodeEnum),
    ].map((code) => `apiErrors.${code}`),
];

describe('Feature: messages of the agenda tasks (decision 0037)', () => {
    it.each(I18N_CONFIG.supportedLocales)(
        'has every key of « À faire », of the task sheet and of the server errors in %s',
        (locale) => {
            const keys = flattenLocale(
                RESOURCES[locale][CALENDAR_TASKS_NAMESPACE],
            ).map(({ key }) => key);

            expect(REQUIRED_KEYS.filter((key) => !keys.includes(key))).toEqual(
                [],
            );
        },
    );
});
