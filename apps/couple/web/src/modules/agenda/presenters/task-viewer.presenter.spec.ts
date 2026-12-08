import {
    A_CALENDAR_TASK,
    A_PAIRED_COUPLE,
    A_TASK_OWNER_ID,
    A_TASK_PARTNER_ID,
} from '@cocooning/couple-client-business-logic/testing';
import { presentTaskViewerId } from './task-viewer.presenter';

const { partners } = A_PAIRED_COUPLE;

describe('Feature: who reads the tasks (R17)', () => {
    it('is the author of a task of mine', () => {
        expect(presentTaskViewerId([A_CALENDAR_TASK], partners)).toBe(
            A_TASK_OWNER_ID,
        );
    });

    it('is the other partner of the couple when every task is the other’s', () => {
        const theirs = { ...A_CALENDAR_TASK, isOwner: false };

        expect(presentTaskViewerId([theirs], partners)).toBe(A_TASK_PARTNER_ID);
    });

    it('is nobody without any task', () => {
        expect(presentTaskViewerId([], partners)).toBeNull();
    });
});
