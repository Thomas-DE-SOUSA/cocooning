import { z } from 'zod';
import { ThemePreferenceEnum } from './theme-preference';

export const themePreferenceSchema = z.enum(ThemePreferenceEnum);
