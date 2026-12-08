import {
    Injectable,
    type OnApplicationBootstrap,
    type OnModuleDestroy,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { RemindCalendarTasksUseCase } from '@cocooning/couple-server-business-logic/agenda';
import { Logger } from '@cocooning/shared-kernel/ports';
import type { Environment } from '../../../../env';

// R21: a reminder hour is a minute of the Paris wall clock; the interval never differs between environments (core.md rule 8).
export const CALENDAR_TASK_REMINDER_TICK_INTERVAL_MS = 60_000;

// Primary adapter of the scheduled reminder, inside the API process (decisions 0021, D6): no worker, no queue.
// A tick never overlaps the previous one; lastRemindedOn and the version guard a restart or a second process.
@Injectable()
export class CalendarTaskReminderScheduler
    implements OnApplicationBootstrap, OnModuleDestroy
{
    private timer: NodeJS.Timeout | null = null;
    private running: Promise<void> | null = null;

    constructor(
        private readonly remindCalendarTasks: RemindCalendarTasksUseCase,
        private readonly config: ConfigService<Environment, true>,
        private readonly logger: Logger,
    ) {
        this.logger.setContext(CalendarTaskReminderScheduler.name);
    }

    // Disabled in the E2E tests, which call tick() on a clock they move.
    onApplicationBootstrap(): void {
        const enabled = this.config.getOrThrow(
            'CALENDAR_TASK_REMINDER_SCHEDULER_ENABLED',
            { infer: true },
        );
        if (!enabled) return;
        this.timer = setInterval(() => {
            void this.tick();
        }, CALENDAR_TASK_REMINDER_TICK_INTERVAL_MS);
        this.timer.unref();
    }

    async onModuleDestroy(): Promise<void> {
        if (this.timer !== null) clearInterval(this.timer);
        this.timer = null;
        await this.running;
    }

    // A failed tick is logged and retried by the next one; it never stops the API.
    async tick(): Promise<void> {
        if (this.running !== null) return;
        this.running = this.runOnce();
        await this.running;
        this.running = null;
    }

    // Logged by its error alone: never a title (core.md rule 33).
    private async runOnce(): Promise<void> {
        try {
            await this.remindCalendarTasks.execute();
        } catch (error) {
            this.logger.error('Calendar task reminder tick failed', { error });
        }
    }
}
