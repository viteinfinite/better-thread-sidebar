/** Paseo's identity palette: the text colors it gives machine names, on light and dark themes. */
const palette = [
  { light: "#6d49b5", dark: "#a392d5" }, // violet
  { light: "#3d6985", dark: "#6aa6ce" }, // sky
  { light: "#3e6e5d", dark: "#6cae96" }, // emerald
  { light: "#845838", dark: "#cc8f64" }, // orange
  { light: "#974168", dark: "#d87da3" }, // pink
  { light: "#5251c2", dark: "#9299d5" }, // indigo
  { light: "#3e6d6c", dark: "#6cacab" }, // teal
  { light: "#9c4243", dark: "#d88381" }, // red
  { light: "#716239", dark: "#b29d64" }, // amber
  { light: "#39649e", dark: "#7ba1d5" }, // blue
];

function isLight(surface: string) {
  const hex = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})/i.exec(surface);
  if (!hex) return false;
  const [red, green, blue] = hex.slice(1).map(channel => parseInt(channel, 16));
  return 0.299 * red + 0.587 * green + 0.114 * blue > 140;
}

/**
 * A machine's text color. Paseo does not tell plugins which color the user gave a machine, so this derives
 * one from its id, moving to the next free color when two machines land on the same one.
 */
export function hostColor(serverId: string, serverIds: readonly string[], surface: string): string {
  const taken = new Set<number>();
  let slot = 0;
  for (const id of [...serverIds].sort()) {
    let hash = 0;
    for (let index = 0; index < id.length; index++) hash = (hash * 31 + id.charCodeAt(index)) >>> 0;
    slot = hash % palette.length;
    while (taken.has(slot) && taken.size < palette.length) slot = (slot + 1) % palette.length;
    taken.add(slot);
    if (id === serverId) break;
  }
  return palette[slot][isLight(surface) ? "light" : "dark"];
}
