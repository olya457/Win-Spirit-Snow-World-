import { createContext, useContext } from 'react';
import { useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { getResponsiveLayout } from '../utils/layout';
export const NavigationInsetContext = createContext(0);
export function useResponsiveLayout(fullWindow = false) {
  const navigationInset = useContext(NavigationInsetContext);
  const { width, height, fontScale } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  return {
    ...getResponsiveLayout(
      width - (fullWindow ? 0 : navigationInset),
      height,
      fontScale,
      insets.left + insets.right,
    ),
    sideNavigation: navigationInset > 0,
    insets,
    fontScale,
  };
}
