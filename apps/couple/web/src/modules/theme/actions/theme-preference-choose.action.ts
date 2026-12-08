'use server';

import type { ApiError } from '@cocooning/couple-client-business-logic/shared';
import type { Result } from '@cocooning/shared-kernel/utils';
import { cookies } from 'next/headers';
import type { ThemePreference } from '@/shared/application/theme/theme-preference';
import { chooseThemePreference } from '../services/theme-preference-choice.service';

export async function themePreferenceChooseAction(
    preference: ThemePreference,
): Promise<Result<null, ApiError>> {
    return chooseThemePreference(preference, cookies);
}
