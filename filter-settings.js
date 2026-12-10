export const FILTER_MODES = ["fold", "hide-high", "hide-suspected"];

export function getFilterMode(settings) {
  if (FILTER_MODES.includes(settings.filterMode)) return settings.filterMode;
  return settings.hideMatchedComments === true ? "hide-high" : "fold";
}
