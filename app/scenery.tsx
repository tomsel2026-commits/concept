import { type CSSProperties } from "react";
import { Check, Castle, Cog, Star, Mountain, Orbit } from "lucide-react";

export const themes = {
  gothic: "Готический",
  london: "Британский индустриальный",
  soviet: "Советский",
  america: "Американский",
  orbit: "Космический футуризм",
};
export type Theme = keyof typeof themes;
const symbols = {
  gothic: Castle,
  london: Cog,
  soviet: Star,
  america: Mountain,
  orbit: Orbit,
};
type Finish = { key: string; name: string; dark: boolean; css: CSSProperties };
function finish(
  key: string,
  name: string,
  colors: string,
  font: string,
  radius: string,
  button: string,
  dark = false,
): Finish {
  const [ground, bar, paper, ink, accent, line, trim] = colors
    .split(" ")
    .map((x) => "#" + x);
  return {
    key,
    name,
    dark,
    css: {
      "--ground": ground,
      "--bar": bar,
      "--paper": paper,
      "--ink": ink,
      "--accent": accent,
      "--border": line,
      "--trim": trim,
      "--display": font,
      "--radius": radius,
      "--curve": button,
    } as CSSProperties,
  };
}
const book = "Georgia, serif",
  classic = '"Palatino Linotype", Georgia, serif',
  clean = '"Segoe UI", sans-serif',
  narrow = '"Bahnschrift Condensed","Arial Narrow",sans-serif',
  tech = 'Bahnschrift, "Segoe UI", sans-serif',
  round = '"Century Gothic", "Segoe UI", sans-serif';
export const designs: Record<Theme, Finish[]> = {
  gothic: [
    finish(
      "keep",
      "Цитадель",
      "d9c7a8 292517 f6ead5 332212 77421a a88658 f7cf8a",
      classic,
      "17px",
      "9px 2px",
    ),
    finish(
      "luna",
      "Ноктюрн",
      "090f20 0c1325 19283d e4efff b6d9ff 526781 d3e6ff",
      "Cambria,serif",
      "22px 4px",
      "28px 4px",
      true,
    ),
    finish(
      "rose",
      "Витраж",
      "210b15 320f1c 451927 ffeccc f8c77a 986338 ffce81",
      book,
      "4px",
      "4px",
      true,
    ),
    finish(
      "ivy",
      "Аббатство",
      "b2c6aa 193d2d f0f3df 223529 275e41 799473 e2cd92",
      "Constantia, Georgia, serif",
      "32px 5px",
      "32px 6px",
    ),
  ],
  london: [
    finish(
      "thames",
      "Темза",
      "9e815e 382e24 f1e0bd 3c2b1c 7c4119 94744d f6cf8b",
      "Cambria, Georgia,serif",
      "3px",
      "2px",
    ),
    finish(
      "express",
      "Экспресс",
      "102623 082522 123d36 fff2d2 f5ca72 a18c5c f9d98e",
      classic,
      "12px",
      "40px",
      true,
    ),
    finish(
      "brass",
      "Часовщик",
      "20120f 201512 39241e ffebca f9b672 996747 ffd091",
      book,
      "8px",
      "8px",
      true,
    ),
    finish(
      "harbour",
      "Верфь",
      "b6c7ce 1d384b e8f0ee 193348 205a7b 7491a0 dae8e7",
      "'Book Antiqua',Georgia,serif",
      "0px",
      "5px",
    ),
  ],
  soviet: [
    finish(
      "launch",
      "Старт",
      "e7d8b7 b72b1b f8efd8 202634 ad261b 292933 fde1a4",
      "Impact, 'Arial Narrow', sans-serif",
      "0px",
      "0px",
    ),
    finish(
      "metro",
      "Метро",
      "26433a 103b32 f4e9d0 27392f 85511a b3894e ffdb86",
      "'Times New Roman',serif",
      "4px",
      "4px",
    ),
    finish(
      "coast",
      "Ривьера",
      "b9dfeb 086486 fff5dd 103f56 a83726 548999 fff2ca",
      "Georgia,serif",
      "22px",
      "50px",
    ),
    finish(
      "polar",
      "Арктика",
      "071b28 0a2937 103449 ecffff 77efd7 38768a 96ffdf",
      narrow,
      "3px",
      "3px",
      true,
    ),
  ],
  america: [
    finish(
      "route",
      "Трасса 66",
      "c2e5d8 15525c fff7df 173b47 a02c1c 277179 ffe8ac",
      book,
      "18px",
      "36px",
    ),
    finish(
      "deco",
      "Манхэттен",
      "11141b 111620 1c2029 fdecd2 efc583 977e55 ffd893",
      "'Century Gothic',sans-serif",
      "1px",
      "0px",
      true,
    ),
    finish(
      "diner",
      "Майами",
      "250c35 1e0e3c 341843 fff1fd 75fcfa b53b88 ff93dc",
      "'Trebuchet MS',sans-serif",
      "26px",
      "44px",
      true,
    ),
    finish(
      "park",
      "Йосемити",
      "d6ceb0 213c30 f4edd6 223b2e 824120 75836a ffce86",
      "'Bookman Old Style', Georgia, serif",
      "8px",
      "6px",
    ),
  ],
  orbit: [
    finish(
      "nebula",
      "Орбита",
      "060c24 0b1230 131e42 f1f6ff 70ebff 4669a2 81f4ff",
      tech,
      "16px",
      "10px",
      true,
    ),
    finish(
      "cloud",
      "Элизиум",
      "cae4f2 214862 f6fcff 14354e 086082 98bfd3 d7fbff",
      round,
      "30px",
      "48px",
    ),
    finish(
      "mars",
      "Марс",
      "221617 271817 352527 fff0db ffaa64 8e5940 ff9e55",
      narrow,
      "4px",
      "0px",
      true,
    ),
    finish(
      "horizon",
      "Горизонт",
      "080609 0b090c 19161a fff4de f9c584 67533f ffe2a8",
      "'Segoe UI', sans-serif",
      "24px",
      "40px",
      true,
    ),
  ],
};

export function Scene({ theme, index }: { theme: Theme; index: number }) {
  // Render one quadrant of the theme atlas. Overscan excludes the shared seams.
  return (
    <span
      aria-hidden="true"
      className="landscape"
      style={{
        backgroundImage:
          'url("' +
          (process.env.NEXT_PUBLIC_BASE_PATH || "") +
          "/" +
          theme +
          '.webp")',
        backgroundPosition:
          (index % 2 ? "99%" : "1%") + " " + (index > 1 ? "99%" : "1%"),
      }}
    />
  );
}

export function Gallery({
  selected,
  apply,
}: {
  selected: string;
  apply: (theme: Theme, index: number) => void;
}) {
  return (
    <div className="gallery">
      {(Object.keys(themes) as Theme[]).map((t) => {
        const Symbol = symbols[t];
        return (
          <section key={t} aria-label={themes[t]}>
            <h3>
              <Symbol aria-hidden="true" />
              <span>
                {themes[t]}
                {t === "london" && <small>XIX век</small>}
              </span>
            </h3>
            <div className="options">
              {designs[t].map((d, i) => (
                <button
                  key={d.key}
                  aria-pressed={selected === d.key}
                  onClick={() => apply(t, i)}
                  style={d.css}
                >
                  <span className="swatch">
                    <Scene theme={t} index={i} />
                    {selected === d.key && (
                      <i>
                        <Check />
                      </i>
                    )}
                  </span>
                  <span className="caption">{d.name}</span>
                </button>
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
