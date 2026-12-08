import { createContext } from 'react';

// R16: the days of the month where a task falls, read by each day button of react-day-picker.
export const TaskDaysContext = createContext<readonly string[]>([]);
