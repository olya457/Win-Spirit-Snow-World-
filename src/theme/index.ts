import { StyleSheet } from 'react-native';
export const colors = {
  bg: '#082c58',
  panel: '#103e65',
  border: '#39779b',
  text: '#f1faff',
  muted: '#bed9ec',
  blue: '#a5e5ff',
  pink: '#66cfff',
};
export const winterGradient = ['#082c58', '#10528a', '#237da3'];
export const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { padding: 18, gap: 16, paddingBottom: 36 },
  title: {
    fontSize: 26,
    color: colors.text,
    fontWeight: '500',
    letterSpacing: -0.8,
  },
  heading: { fontSize: 21, color: colors.text, fontWeight: '500' },
  text: { fontSize: 14, color: colors.text, lineHeight: 22 },
  muted: { fontSize: 13, color: colors.muted, lineHeight: 21 },
  label: {
    fontSize: 10,
    color: colors.blue,
    letterSpacing: 1.5,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  card: {
    backgroundColor: colors.panel,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 22,
    padding: 16,
    gap: 12,
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  between: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.panel,
    borderRadius: 15,
    paddingHorizontal: 15,
    paddingVertical: 13,
    color: colors.text,
    fontSize: 14,
    minHeight: 48,
  },
  divider: { height: 1, backgroundColor: colors.border },
});
