/** `?allavapen` unlocks every weapon for trying them out. Only on the development server. */
export const wantsAllWeapons = (search: string, development: boolean): boolean =>
  development && new URLSearchParams(search).has("allavapen");
