import type { ApplyThemeParams } from '@cloudscape-design/components/theming';
import {
  colorTextBodySecondary,
  fontSizeBodyM,
  fontWeightNormal,
} from '@cloudscape-design/design-tokens';
import { Density, Theme } from '@cloudscape-design/global-styles';

export const themeClass = Theme.VisualRefresh;
export const defaultDensity = Density.Comfortable;
const workspaceTokens = { borderRadiusButton: '8px' };

export const surfaceTheme: ApplyThemeParams = {
  baseThemeId: themeClass,
  selector: '[data-enterprise-workspace]',
  theme: { tokens: workspaceTokens },
};

export const navigationTheme: ApplyThemeParams = {
  baseThemeId: themeClass,
  selector: `${surfaceTheme.selector} [data-workspace-sidebar]`,
  theme: {
    tokens: {
      ...workspaceTokens,
      sizeSideNavigationItemHeight: { compact: '28px', comfortable: '36px' },
      fontSizeExpandableHeading: fontSizeBodyM,
      fontWeightHeadingS: fontWeightNormal,
      colorTextExpandableSectionDefault: colorTextBodySecondary,
    },
  },
};
