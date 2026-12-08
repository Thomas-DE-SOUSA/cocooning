import { themePreferenceChooseAction } from '../actions/theme-preference-choose.action';
import type { ThemePreferenceGateway } from './ports/theme-preference.gateway';
import { ServerActionThemePreferenceGateway } from './server-action/server-action-theme-preference.gateway';

export const themePreferenceGateway: ThemePreferenceGateway =
    new ServerActionThemePreferenceGateway(themePreferenceChooseAction);
