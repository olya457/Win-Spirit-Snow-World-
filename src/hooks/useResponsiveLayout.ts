import { useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { getResponsiveLayout } from '../utils/layout';
export function useResponsiveLayout() {
  const { width, height, fontScale } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  return {
    ...getResponsiveLayout(
      width,
      height,
      fontScale,
      insets.left + insets.right,
    ),
    insets,
    fontScale,
  };
}
