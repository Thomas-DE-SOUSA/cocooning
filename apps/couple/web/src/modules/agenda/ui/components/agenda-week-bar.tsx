import { cn } from '@cocooning/design-system';
import type { AgendaWeekEvent } from '../../view-models/agenda-month.view-model';
import { TINT_OUTLINE, TINT_WASH } from './event-tint-classes';
import { weekSlotStyle } from './week-slot-style';

type Props = {
    readonly event: AgendaWeekEvent;
};

// An event of the week in the month grid, its title alone, as one bar over its days (decision 0084). A bar that goes
// on into the next or previous week keeps that side square and flush.
export function AgendaWeekBar({ event }: Props) {
    return (
        <span
            data-slot="week-bar"
            data-tint={event.tint}
            className={cn(
                'absolute truncate rounded px-1 text-[10.5px] leading-4 font-semibold text-foreground',
                event.isPrivate
                    ? cn('ring-1 ring-inset', TINT_OUTLINE[event.tint])
                    : TINT_WASH[event.tint],
                event.opensBefore && 'rounded-l-none',
                event.runsAfter && 'rounded-r-none',
                !event.isInMonth && 'opacity-50',
            )}
            style={weekSlotStyle({
                ...event,
                isOpenLeft: event.opensBefore,
                isOpenRight: event.runsAfter,
            })}
        >
            {event.title}
        </span>
    );
}
