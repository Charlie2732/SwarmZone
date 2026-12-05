/** The studio's own 5×7 pixel font, taken from DropZone. Only the letters the studio texts need. */
const GLYPHS: Record<string, string> = {
  A: ".###. #...# #...# ##### #...# #...# #...#",
  C: ".###. #...# #.... #.... #.... #...# .###.",
  D: "###.. #..#. #...# #...# #...# #..#. ###..",
  E: "##### #.... #.... ####. #.... #.... #####",
  G: ".###. #...# #.... #.### #...# #...# .####",
  H: "#...# #...# #...# ##### #...# #...# #...#",
  I: ".###. ..#.. ..#.. ..#.. ..#.. ..#.. .###.",
  M: "#...# ##.## #.#.# #.#.# #...# #...# #...#",
  N: "#...# #...# ##..# #.#.# #..## #...# #...#",
  O: ".###. #...# #...# #...# #...# #...# .###.",
  P: "####. #...# #...# ####. #.... #.... #....",
  R: "####. #...# #...# ####. #.#.. #..#. #...#",
  S: ".#### #.... #.... .###. ....# ....# ####.",
  T: "##### ..#.. ..#.. ..#.. ..#.. ..#.. ..#..",
  U: "#...# #...# #...# #...# #...# #...# .###.",
  "0": ".###. #...# #..## #.#.# ##..# #...# .###.",
  "2": ".###. #...# ....# ...#. ..#.. .#... #####",
  "6": "..##. .#... #.... ####. #...# #...# .###.",
  " ": "..... ..... ..... ..... ..... ..... .....",
  "©": ".###. #...# #.##. #.#.. #.##. #...# .###.",
};

export const textWidth = (value: string): number => (value.length ? value.length * 6 - 1 : 0);

/** The lit pixels of a text, drawn in capitals. */
export function pixels(value: string): [number, number][] {
  return [...value.toUpperCase()].flatMap((letter, i) => {
    const glyph = GLYPHS[letter];
    if (!glyph) throw new Error(`No glyph for ${letter}`);
    return glyph.split(" ").flatMap((row, y) => [...row].flatMap((dot, x): [number, number][] => (dot === "#" ? [[i * 6 + x, y]] : [])));
  });
}
