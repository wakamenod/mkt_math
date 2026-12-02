import type { Figure, FigureLine } from "../../content/problems";

/**
 * 座標平面の図。
 *
 * グラフをかく問題の答えに添える。画像ファイルにしないのは、テーマごとに
 * 明るい面・暗い面の2枚が要るうえ、中身をテストで検証できないため。
 * 色はすべて CSS 変数から取るので、テーマを切り替えると図の色も変わる
 * （KaTeX やチャートと同じ扱い）。
 */

/** 図の一辺（SVG 座標）。実寸は親が CSS で決める。 */
const SIZE = 200;
/** 矢印と目盛りの数字が入るぶんの余白。 */
const PAD = 14;
const CENTER = SIZE / 2;
const RADIUS = CENTER - PAD;

/** 線は系列色を順に使う。隣り合う線が区別できる検証済みの並び。 */
const SERIES = [
  "var(--color-series-1)",
  "var(--color-series-2)",
  "var(--color-series-3)",
  "var(--color-series-4)",
  "var(--color-series-5)",
];

/** 直線の指定を `y = ax + b` に正規化する。縦線は a を持たない。 */
function normalize(line: FigureLine): { a: number | null; b: number; x?: number } {
  if (line.x !== undefined) return { a: null, b: 0, x: line.x };
  if (line.y !== undefined) return { a: 0, b: line.y };
  return { a: line.a ?? 0, b: line.b ?? 0 };
}

/**
 * 線分を表示範囲の正方形で切り取る（Liang–Barsky）。
 * 直線は十分長い線分として渡す。範囲の外に出た部分を描くと、
 * 軸の外側にはみ出して図が読めなくなる。
 */
function clip(
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  max: number,
): [number, number, number, number] | null {
  let t0 = 0;
  let t1 = 1;
  const dx = x1 - x0;
  const dy = y1 - y0;
  const p = [-dx, dx, -dy, dy];
  const q = [x0 + max, max - x0, y0 + max, max - y0];
  for (let i = 0; i < 4; i++) {
    if (p[i] === 0) {
      if (q[i] < 0) return null;
      continue;
    }
    const r = q[i] / p[i];
    if (p[i] < 0) {
      if (r > t1) return null;
      if (r > t0) t0 = r;
    } else {
      if (r < t0) return null;
      if (r < t1) t1 = r;
    }
  }
  return [x0 + t0 * dx, y0 + t0 * dy, x0 + t1 * dx, y0 + t1 * dy];
}

export function Graph({
  figure,
  className = "",
}: {
  figure: Figure;
  className?: string;
}) {
  const max = figure.max ?? 5;
  const toX = (x: number) => CENTER + (x / max) * RADIUS;
  const toY = (y: number) => CENTER - (y / max) * RADIUS;

  // 目盛りが細かすぎると読めないので、範囲が広いときは間隔を広げる
  const step = max <= 6 ? 1 : Math.ceil(max / 5);
  const ticks: number[] = [];
  for (let v = step; v <= max; v += step) ticks.push(v, -v);
  const labelEvery = max / step > 6 ? step * 2 : step;

  let color = 0;
  const nextColor = () => SERIES[color++ % SERIES.length];

  return (
    <svg
      viewBox={`0 0 ${SIZE} ${SIZE}`}
      // 言葉の答えがすぐ隣にあるので、読み上げは重複させない
      aria-hidden
      className={`block h-auto w-44 max-w-full ${className}`}
    >
      {/* 方眼 */}
      <g stroke="var(--color-line)" strokeWidth={0.5}>
        {ticks.map((v) => (
          <line key={`gx${v}`} x1={toX(v)} y1={PAD} x2={toX(v)} y2={SIZE - PAD} />
        ))}
        {ticks.map((v) => (
          <line key={`gy${v}`} x1={PAD} y1={toY(v)} x2={SIZE - PAD} y2={toY(v)} />
        ))}
      </g>

      {/* 軸 */}
      <g stroke="var(--color-ink-faint)" strokeWidth={1}>
        <line x1={PAD - 6} y1={CENTER} x2={SIZE - PAD + 6} y2={CENTER} />
        <line x1={CENTER} y1={SIZE - PAD + 6} x2={CENTER} y2={PAD - 6} />
      </g>
      <g fill="var(--color-ink-faint)">
        <polygon
          points={`${SIZE - PAD + 6},${CENTER} ${SIZE - PAD},${CENTER - 3} ${SIZE - PAD},${CENTER + 3}`}
        />
        <polygon
          points={`${CENTER},${PAD - 6} ${CENTER - 3},${PAD} ${CENTER + 3},${PAD}`}
        />
      </g>

      {/* 目盛りの数字と原点 */}
      <g fill="var(--color-ink-faint)" fontSize={7}>
        {ticks
          .filter((v) => Math.abs(v) % labelEvery === 0)
          .map((v) => (
            <text key={`tx${v}`} x={toX(v)} y={CENTER + 9} textAnchor="middle">
              {v}
            </text>
          ))}
        {ticks
          .filter((v) => Math.abs(v) % labelEvery === 0)
          .map((v) => (
            <text key={`ty${v}`} x={CENTER - 4} y={toY(v) + 2.5} textAnchor="end">
              {v}
            </text>
          ))}
        <text x={CENTER - 4} y={CENTER + 9} textAnchor="end">
          O
        </text>
      </g>

      {/* 直線 */}
      {(figure.lines ?? []).map((line, i) => {
        const { a, b, x } = normalize(line);
        const ends =
          a === null
            ? ([x!, -max, x!, max] as [number, number, number, number])
            : clip(-max, a * -max + b, max, a * max + b, max);
        if (!ends) return null;
        const [x0, y0, x1, y1] = ends;
        const stroke = line.guide ? "var(--color-ink-faint)" : nextColor();
        return (
          <g key={`l${i}`}>
            <line
              x1={toX(x0)}
              y1={toY(y0)}
              x2={toX(x1)}
              y2={toY(y1)}
              stroke={stroke}
              strokeWidth={1.6}
              strokeDasharray={line.guide ? "3 2" : undefined}
            />
            {line.label && (
              <text
                x={toX(x1)}
                y={toY(y1) - 3}
                fill={stroke}
                fontSize={7}
                textAnchor="end"
              >
                {line.label}
              </text>
            )}
          </g>
        );
      })}

      {/* 反比例の双曲線。原点に近いほど範囲の外へ出るので、出ない側から描き始める。 */}
      {(figure.curves ?? []).map((curve, i) => {
        const stroke = nextColor();
        const start = Math.abs(curve.k) / max;
        const path = (sign: 1 | -1) => {
          const points: string[] = [];
          for (let t = 0; t <= 40; t++) {
            const x = sign * (start + ((max - start) * t) / 40);
            points.push(`${toX(x)},${toY(curve.k / x)}`);
          }
          return points.join(" ");
        };
        return (
          <g key={`c${i}`} fill="none" stroke={stroke} strokeWidth={1.6}>
            <polyline points={path(1)} />
            <polyline points={path(-1)} />
          </g>
        );
      })}

      {/* 線分。補助線は色を使わない（正方形の4辺が4色になると図が騒がしい） */}
      {(figure.segments ?? []).map((segment, i) => {
        const stroke = segment.guide ? "var(--color-ink-faint)" : nextColor();
        return (
          <g key={`s${i}`}>
            <line
              x1={toX(segment.from[0])}
              y1={toY(segment.from[1])}
              x2={toX(segment.to[0])}
              y2={toY(segment.to[1])}
              stroke={stroke}
              strokeWidth={1.6}
              strokeDasharray={segment.guide ? "3 2" : undefined}
            />
            {!segment.guide && (
              <>
                <circle
                  cx={toX(segment.from[0])}
                  cy={toY(segment.from[1])}
                  r={2}
                  fill={stroke}
                />
                <circle
                  cx={toX(segment.to[0])}
                  cy={toY(segment.to[1])}
                  r={2}
                  fill={stroke}
                />
              </>
            )}
          </g>
        );
      })}

      {/* 点。グラフが通る目印にも使うので、線より上に描く。 */}
      {(figure.points ?? []).map((point, i) => (
        <g key={`p${i}`}>
          <circle
            cx={toX(point.x)}
            cy={toY(point.y)}
            r={2.5}
            fill="var(--color-ink)"
          />
          {point.label && (
            <text
              x={toX(point.x) + 4}
              y={toY(point.y) - 4}
              fill="var(--color-ink-soft)"
              fontSize={7}
            >
              {point.label}
            </text>
          )}
        </g>
      ))}
    </svg>
  );
}
