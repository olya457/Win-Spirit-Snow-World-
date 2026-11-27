export function getResponsiveLayout(
  width: number,
  height: number,
  fontScale = 1,
  horizontalInset = 0,
) {
  const availableWidth = Math.max(240, width - horizontalInset);
  const expanded = availableWidth >= 640 && fontScale < 1.6;
  const compact = availableWidth < 360 || height < 700;
  const gutter = availableWidth < 360 ? 14 : expanded ? 28 : 18;
  const frameWidth = Math.min(availableWidth, 1120);
  const contentWidth = frameWidth - gutter * 2;
  const readingWidth = Math.min(availableWidth, 720);
  const gridColumns =
    contentWidth < 300 || fontScale >= 1.6
      ? 1
      : contentWidth >= 940
      ? 4
      : contentWidth >= 680
      ? 3
      : 2;
  return {
    width,
    height,
    availableWidth,
    expanded,
    compact,
    gutter,
    frameWidth,
    contentWidth,
    readingWidth,
    gridColumns,
    cardWidth: (contentWidth - (gridColumns - 1) * 12) / gridColumns,
    landscape: width > height,
  };
}

export function getNavigationLayout(width: number, height: number) {
  const sidebar = width > height;
  return { sidebar, contentInset: sidebar ? 96 : 0 };
}
