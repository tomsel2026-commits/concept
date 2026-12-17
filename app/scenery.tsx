import { useId } from "react";

export const themes = {
  gothic: "Готический",
  london: "Британский индустриальный · XIX век",
  soviet: "Советский",
  america: "Американский",
  orbit: "Космический футуризм",
};
export type Theme = keyof typeof themes;
const skies = {
  london: ["#345156", "#ebad65"],
  soviet: ["#f0dcb3", "#ffefc7"],
  america: ["#177481", "#ffcf88"],
  orbit: ["#090b35", "#8646cf"],
};
const seq = (n: number) => Array.from({ length: n }, (_, i) => i);

function London() {
  return (
    <>
      <circle cx="612" cy="130" r="85" fill="#ffe5a4" />
      <path
        fill="#ffdaa3"
        opacity=".45"
        d="M0 107L410 97 512 110 367 118H0M500 85L746 64H800V90M535 164L800 146V171"
      />
      {seq(25).map((i) => (
        <g
          key={i}
          transform={`translate(${i * 34} ${150 + ((i * 37) % 82)})`}
          fill="#614535"
          opacity=".68"
        >
          <path d="M0 130V0L35 -20V130" />
          <rect x="19" y="-49" width="8" height="60" />
          <path
            fill="#372e27"
            opacity=".4"
            d="M19 -49Q14 -64 -16 -62T-85 -90Q-33 -74 -12 -78T27 -49"
          />
        </g>
      ))}
      <g fill="#2b3433">
        <path d="M0 260V192L45 161 93 192 140 161 188 192V260M54 180L60 41H77L81 180M56 48V37H81V48M135 180L140 88H151L156 180M621 266V194L680 148 742 194V266" />
        <path d="M60 37Q52 17 25 24L0 15V0Q79 0 77 37" opacity=".48" />
        {seq(12).map((i) => (
          <rect
            key={i}
            x={7 + i * 15}
            y="203"
            width="7"
            height="22"
            fill="#efb360"
          />
        ))}
      </g>
      <g transform="translate(646 0)" fill="#292d26">
        <path d="M-33 258V102H-38L-25 75H-20L0 15 20 75H25L38 102H33V258Z" />
        <path
          stroke="#282523"
          strokeWidth="3"
          d="M0 6V37M-31 110V69M31 110V69"
        />
        <path
          fill="#a56b39"
          d="M0 24L-12 73H0M-25 79H26V83H-25M-28 89H28V93H-28M-33 104H33V108H-33M-33 166H33V171H-33"
        />
        <circle
          cy="136"
          r="24"
          fill="#ffe7aa"
          stroke="#a56b39"
          strokeWidth="3"
        />
        {seq(12).map((i) => (
          <path
            key={i}
            transform={`rotate(${i * 30} 0 136)`}
            stroke="#392718"
            strokeWidth="2"
            d="M0 115V119"
          />
        ))}
        <path
          d="M-11 127L0 136 15 129"
          stroke="#392718"
          strokeWidth="3"
          fill="none"
        />
        {seq(7).map((i) => (
          <rect
            key={i}
            x={i * 8 - 26}
            y="178"
            width="4"
            height="64"
            fill="#bf834c"
          />
        ))}
      </g>
      <path fill="#815735" d="M0 252H800V360H0Z" />
      {seq(46).map((i) => (
        <rect
          key={i}
          x={(i * 137) % 800}
          y={258 + ((i * 17) % 92)}
          width={15 + (i % 9) * 8}
          height="2"
          fill="#fac582"
          opacity=".57"
        />
      ))}
      <g fill="#142628">
        {seq(7).map((i) => (
          <path
            key={i}
            transform={`translate(${i * 130 - 60} 0)`}
            d="M0 330V243H131V330H119V312C119 244 12 244 12 312V330Z"
          />
        ))}
        <path d="M0 231H800V237H0M0 353L800 335V360H0" />
        {seq(70).map((i) => (
          <rect key={i} x={12 * i} y="232" width="3" height="14" />
        ))}
      </g>
    </>
  );
}

function Soviet() {
  return (
    <>
      <path
        fill="#cc3224"
        d="M0 0H328L568 296 0 107ZM0 132L565 298 0 224ZM352 0H478L574 272ZM800 0V360H736L611 272Z"
      />
      <circle cx="620" cy="154" r="124" fill="#e13e24" />
      <path
        fill="#202f38"
        d="M0 315L800 247V360H0M0 233H211V340H0M48 248V160H77V241M97 245V131H127V241M147 245V184H177V241"
      />
      {seq(11).map((i) => (
        <path
          key={i}
          fill="#fae6af"
          transform={`translate(${i * 19} 0)`}
          d="M0 244H10V265H0M0 273H10V294H0"
        />
      ))}
      <g transform="translate(629 156) rotate(31)">
        <path fill="#f7dda7" d="M-24 73L-53 304H53L24 73" />
        <path fill="#ee9e27" d="M-13 74L0 256 13 74" />
        <path fill="#202f38" d="M-24 7L-52 53V109L0 63 52 109V53L24 7" />
        <path fill="#fff4ce" d="M0 -148Q-41 -96 -19 81H19Q41 -96 0 -148" />
        <path fill="#223847" d="M0 -148Q41 -96 19 81H4Q18 -68 0 -148" />
        <path
          fill="#bd231c"
          d="M0 -148Q-14 -124 -18 -104H18Q14 -124 0 -148M-25 32H25L23 48H-23"
        />
        <circle
          cy="-56"
          r="15"
          fill="#1f3542"
          stroke="#f8dda3"
          strokeWidth="4"
        />
      </g>
      <g transform="translate(235 80)" fill="#192f39">
        <circle r="25" />
        <path
          stroke="#192f39"
          strokeWidth="3"
          d="M-12 10L-92 85M0 19L-42 97M12 14L-6 102"
        />
        <path d="M-15 -7Q-10 -20 8 -15" fill="#fff1ca" />
      </g>
      <path fill="#b6281a" d="M0 360L800 284V321L0 360Z" />
    </>
  );
}

function America() {
  return (
    <>
      <circle cx="598" cy="144" r="96" fill="#ffe89e" />
      <path
        fill="#ffefc9"
        d="M0 62L99 59Q126 24 176 57L320 64ZM429 102L551 90 701 102ZM630 45L706 38Q745 11 781 38H800V45"
      />
      <path
        fill="#c75d39"
        d="M0 164L203 142 308 190 487 161 550 192 645 170 800 182V360H0Z"
      />
      {[
        [85, 65, 1],
        [250, 132, 0.6],
        [573, 110, 0.65],
        [710, 52, 1.1],
      ].map(([x, y, s]) => (
        <g key={x} transform={`translate(${x} ${y}) scale(${s})`}>
          <path
            fill="#9a3926"
            d="M-106 155L-42 112 -31 23 -19 22 -15 0 18 0 21 15 29 18 38 102 98 155"
          />
          <path
            fill="#ee8a44"
            d="M-106 155L-42 112 -31 23 -19 22 -15 0 0 0 -6 85 -11 98 -9 38 -19 110 10 119Z"
          />
        </g>
      ))}
      <path fill="#f4ae58" d="M0 221L800 204V360H0Z" />
      <path fill="#cc5730" d="M0 244L315 217 490 246 800 216V360H0Z" />
      <path
        fill="#243e48"
        stroke="#ffd995"
        strokeWidth="5"
        d="M554 211C730 230 278 250 785 365H292C175 251 720 225 554 211Z"
      />
      <path
        fill="none"
        stroke="#ffc05c"
        strokeWidth="5"
        strokeDasharray="20 13"
        d="M548 360C169 253 712 229 554 211"
      />
      {[
        [132, 195, 1.4],
        [730, 219, 1],
        [650, 219, 0.39],
        [29, 236, 0.6],
      ].map(([x, y, s]) => (
        <path
          key={x}
          transform={`translate(${x} ${y}) scale(${s})`}
          d="M0 135V73Q-34 73 -34 50V23Q-27 14 -21 23V48Q-21 56 0 56V0Q10 -14 20 0V77Q37 77 37 64V42Q45 34 51 42V66Q51 93 20 93V135Z"
          fill="#143c40"
        />
      ))}
      <path
        fill="#143c40"
        d="M0 330L194 358 317 360H0ZM800 299L708 321 654 329 786 360H800Z"
      />
    </>
  );
}

function Orbit() {
  return (
    <>
      {seq(155).map((i) => (
        <circle
          key={i}
          cx={(i * 139) % 800}
          cy={(i * i * 11) % 250}
          r={i % 7 === 0 ? 1.7 : 0.75}
          fill="#cefffc"
        />
      ))}
      <g transform="translate(625 112) rotate(-19)">
        <ellipse
          rx="167"
          ry="25"
          stroke="#ac76ff"
          strokeWidth="6"
          fill="none"
        />
        <circle r="80" fill="#ae87fb" />
        <circle cx="14" cy="10" r="73" fill="#3e338d" />
        <path fill="#8171ea" d="M-73 -30Q6 9 78 -13Q60 11 -76 -9" />
        <path
          fill="none"
          stroke="#71f7ff"
          strokeWidth="6"
          d="M-167 0A167 25 0 0 0 167 0"
        />
        <ellipse
          rx="181"
          ry="33"
          stroke="#e1caff"
          strokeWidth="1.4"
          fill="none"
        />
      </g>
      <circle cx="146" cy="76" r="39" fill="#72d8ff" />
      <path
        d="M0 215L115 164 140 185 221 139 327 202 518 140 671 212 800 162V360H0"
        fill="#312e7f"
      />
      {seq(38).map((i) => (
        <g
          key={i}
          transform={`translate(${i * 22} ${194 + ((i * 73) % 69)})`}
          fill="#111638"
        >
          <path d="M0 120V0L19 -11V120" />
          <path
            stroke={i % 3 ? "#5ce3ff" : "#cf88ff"}
            strokeWidth="2"
            d="M4 4V41M11 12V20"
          />
        </g>
      ))}
      {[60, 235, 552, 724].map((x) => (
        <g key={x} transform={`translate(${x} ${(x % 3) * 26})`}>
          <path
            d="M-36 300L-18 170 -7 138 0 60 8 149 22 185 37 300"
            fill="#080f34"
          />
          <path
            stroke="#52e5fc"
            strokeWidth="3"
            d="M0 89V158L-16 199 -24 275M10 183L19 257"
            fill="none"
          />
          <ellipse
            cy="179"
            rx="32"
            ry="6"
            stroke="#db82ff"
            strokeWidth="3"
            fill="none"
          />
        </g>
      ))}
      <path d="M0 281H800V360H0Z" fill="#111036" />
      {seq(56).map((i) => (
        <rect
          key={i}
          x={(i * 179) % 800}
          y={281 + ((i * 17) % 79)}
          width={12 + (i % 5) * 9}
          height="2"
          fill={i % 2 ? "#4388cd" : "#935cd3"}
        />
      ))}
      <path
        d="M-10 311Q291 190 518 297T820 255"
        stroke="#7ffaff"
        strokeWidth="4"
        fill="none"
      />
    </>
  );
}

const scenes = {
  london: London,
  soviet: Soviet,
  america: America,
  orbit: Orbit,
};
export function Scene({
  theme,
  detail = 0,
}: {
  theme: Exclude<Theme, "gothic">;
  detail?: number;
}) {
  const id = useId();
  const SceneArt = scenes[theme];
  const frame = [
    "0 0 800 360",
    "0 0 339 150",
    "450 49 350 155",
    "0 173 426 187",
  ][detail];
  return (
    <svg
      className="scene"
      viewBox={frame}
      preserveAspectRatio="xMaxYMid slice"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={id} x2="0" y2="1">
          <stop stopColor={skies[theme][0]} />
          <stop offset=".65" stopColor={skies[theme][1]} />
        </linearGradient>
      </defs>
      <rect width="800" height="360" fill={`url(#${id})`} />
      <SceneArt />
    </svg>
  );
}
