import { getResponsiveLayout, getNavigationLayout } from '../src/utils/layout';

test('320-point screens keep cards readable without horizontal overflow', () => {
  const layout = getResponsiveLayout(320, 568);
  expect(layout.compact).toBe(true);
  expect(layout.gridColumns).toBe(1);
  expect(layout.cardWidth + layout.gutter * 2).toBe(320);
});
test('iPhone Duo cover and expanded sizes choose different layouts', () => {
  const cover = getResponsiveLayout(466, 678);
  const expanded = getResponsiveLayout(669, 951);
  expect(cover.expanded).toBe(false);
  expect(expanded.expanded).toBe(true);
  expect(
    expanded.cardWidth * expanded.gridColumns +
      12 * (expanded.gridColumns - 1) +
      expanded.gutter * 2,
  ).toBe(669);
});
test('landscape, safe areas and larger text remain within the available window', () => {
  const landscape = getResponsiveLayout(951, 669, 1, 70);
  expect(landscape.expanded).toBe(true);
  expect(landscape.frameWidth).toBeLessThanOrEqual(881);
  const accessible = getResponsiveLayout(669, 951, 1.8);
  expect(accessible.gridColumns).toBe(1);
  expect(accessible.expanded).toBe(false);
  const tablet = getResponsiveLayout(1366, 1024);
  expect(tablet.frameWidth).toBe(1120);
  expect(tablet.gridColumns).toBe(4);
});

test('navigation changes position on rotation and reserves space for the rail', () => {
  expect(getNavigationLayout(466, 678)).toEqual({
    sidebar: false,
    contentInset: 0,
  });
  expect(getNavigationLayout(678, 466)).toEqual({
    sidebar: true,
    contentInset: 96,
  });
  expect(getNavigationLayout(669, 951).sidebar).toBe(false);
  const { contentInset } = getNavigationLayout(951, 669);
  const layout = getResponsiveLayout(951 - contentInset, 669, 1, 70);
  expect(layout.frameWidth + contentInset + 70).toBe(951);
});
