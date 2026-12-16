import * as React from "react";
import { StyleSheet } from "react-native";

/** Text and touch-target sizes for desktop layouts. */
const regular = StyleSheet.create({
  title: { fontSize: 14, lineHeight: 20, fontWeight: "400" },
  small: { fontSize: 12, lineHeight: 16, fontWeight: "400" },
  statusLabel: { fontSize: 12, lineHeight: 16, fontWeight: "400" },
  label: { fontSize: 12, fontWeight: "500" },
  message: { padding: 8, fontSize: 12 },
  menuText: { fontSize: 13 },
  projectLabel: { flex: 1, fontSize: 13, fontWeight: "500" },
  subagentTitle: { fontSize: 12, lineHeight: 18 },
  searchInput: { fontSize: 13 },
  initialsText: { fontSize: 9, fontWeight: "700" },
  initials: { minWidth: 18, height: 16 },
  iconButton: { width: 29, height: 34 },
  menuItem: { minHeight: 32 },
});

/** Phones: larger menus, inputs and touch targets. Rows keep the desktop text sizes, as in Paseo's own sidebar. */
const compact = StyleSheet.create({
  title: regular.title,
  small: regular.small,
  statusLabel: regular.statusLabel,
  label: { fontSize: 14, fontWeight: "500" },
  message: { padding: 10, fontSize: 14 },
  menuText: { fontSize: 16 },
  projectLabel: { flex: 1, fontSize: 16, fontWeight: "500" },
  subagentTitle: { fontSize: 12, lineHeight: 20 },
  // 16px keeps iOS Safari from zooming the page when the search field takes focus.
  searchInput: { fontSize: 16 },
  initialsText: { fontSize: 11, fontWeight: "700" },
  initials: { minWidth: 22, height: 20 },
  iconButton: { width: 40, height: 44 },
  menuItem: { minHeight: 44 },
});

export type TypeScale = { t: typeof regular; compact: boolean; icon: (size: number) => number };

/** Paseo's unscaled row sizes, for versions that do not pass the user's own. */
export const defaultFontSize = { sm: 12, base: 14 };

/** Row text follows Paseo's font sizes, which the user can scale in Settings > Appearance. */
export function typeScaleFor(isCompact: boolean, { sm, base } = defaultFontSize): TypeScale {
  const scale = isCompact ? compact : regular;
  return {
    t: {
      ...scale,
      title: { ...scale.title, fontSize: base },
      small: { ...scale.small, fontSize: sm },
      statusLabel: { ...scale.statusLabel, fontSize: sm },
      subagentTitle: { ...scale.subagentTitle, fontSize: sm },
    },
    compact: isCompact,
    icon: isCompact ? size => Math.round(size * 1.2) : size => size,
  };
}

export const TypeScaleContext = React.createContext<TypeScale>(typeScaleFor(false));

export const useTypeScale = () => React.useContext(TypeScaleContext);
