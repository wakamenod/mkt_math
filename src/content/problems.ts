/**
 * 練習問題の本文と答え。
 *
 * PDF「中１数学 代数全解説」(2025-02-09) の練習問題をそのまま写したもの。
 * 元の PDF は `import/` に置いてある（配布物なので git には入れない）。
 * 数式は `$...$` で囲む（中身は KaTeX の記法）。描画は MathText が行う。
 *
 * ここは表示専用のデータで、記録には一切関わらない。
 * 正答率の分母はいまも DB の `problem_count_snapshot` で、この配列の長さではない。
 * ただし「表示と記録がずれていないこと」は problems.test.ts で見張っている。
 */

/**
 * 答えに添える図。
 *
 * グラフをかく問題は、言葉だけだと「どこを見て合っていると判断するか」が
 * 伝わらない。かといって画像ファイルにすると、テーマごとに2枚必要になり、
 * 中身をテストで検証することもできない。何を描くかだけをデータに持たせて、
 * 描画は SVG に任せる（`src/components/problems/Graph.tsx`）。
 */
export interface FigureLine {
  /** 傾き。`y = ax + b` の a。 */
  a?: number;
  /** 切片。省略時は 0。 */
  b?: number;
  /** 縦の直線 `x = 値`。a・b の代わりに使う。 */
  x?: number;
  /** 横の直線 `y = 値`。`a: 0, b: 値` と同じだが、こう書けると読みやすい。 */
  y?: number;
  label?: string;
  /** 補助線（元からある直線や、問題文で与えられた直線）。破線で描く。 */
  guide?: boolean;
}

export interface FigurePoint {
  x: number;
  y: number;
  label?: string;
}

export interface Figure {
  /** 目盛りの範囲（±この値）。省略時は 5。 */
  max?: number;
  /** 直線。 */
  lines?: FigureLine[];
  /** 反比例 `y = k / x` の双曲線。 */
  curves?: { k: number; label?: string }[];
  /** 点。グラフが通る目印としても使う。 */
  points?: FigurePoint[];
  /** 線分。両端を結ぶ。 */
  segments?: {
    from: [number, number];
    to: [number, number];
    label?: string;
    /** 問題文で与えられた線分（正方形の辺など）。破線で薄く描く。 */
    guide?: boolean;
  }[];
}

export interface Problem {
  /** 小問番号。"(1)" など。小問に分かれていない問題は空文字。 */
  label: string;
  /** 問題文。`$...$` の中が数式。 */
  body: string;
  /** 答え。`$...$` の中が数式。 */
  answer: string;
  /** 答えの補足（考え方・式変形）。 */
  hint?: string;
  /** 答えに添える図。グラフをかく問題で使う。言葉の答えは消さずに併記する。 */
  figure?: Figure;
}

export interface ProblemSet {
  /** 練習問題の番号。exercise_sets.number と対応する。 */
  number: number;
  /** PDF の節見出し。 */
  heading: string;
  /** 「次の式を計算せよ。」などの共通の指示。 */
  prompt?: string;
  /** 問題全体に付く注記。 */
  note?: string;
  problems: Problem[];
}

/** 大分類ごとの本文。PDF があるものだけ起こしてある。 */
export const PROBLEM_SETS: Record<string, ProblemSet[]> = {
  代数1: [
    {
      number: 1,
      heading: "正の数・負の数",
      prompt: "数直線を用いて，次の 2 数の大小を比べよ。",
      problems: [
        { label: "(1)", body: "$-3,\\ 2$", answer: "$-3 < 2$" },
        { label: "(2)", body: "$-5,\\ -6$", answer: "$-6 < -5$" },
        { label: "(3)", body: "$-2.1,\\ -2.2$", answer: "$-2.2 < -2.1$" },
        {
          label: "(4)",
          body: "$-\\dfrac{3}{7},\\ -\\dfrac{1}{2}$",
          answer: "$-\\dfrac{1}{2} < -\\dfrac{3}{7}$",
          hint: "$\\dfrac{3}{7}=0.428\\cdots < 0.5=\\dfrac{1}{2}$ なので，絶対値の大きい $-\\dfrac{1}{2}$ のほうが小さい。",
        },
        {
          label: "(5)",
          body: "$-\\dfrac{1}{100},\\ -\\dfrac{1}{101}$",
          answer: "$-\\dfrac{1}{100} < -\\dfrac{1}{101}$",
          hint: "$\\dfrac{1}{100} > \\dfrac{1}{101}$ なので，符号を付けると大小が逆になる。",
        },
      ],
    },
    {
      number: 2,
      heading: "正・負の数の加法・減法（足し算・引き算）",
      prompt: "次の式を計算せよ。",
      problems: [
        { label: "(1)", body: "$(+2) + (+7)$", answer: "$9$" },
        { label: "(2)", body: "$(-3) + (-9)$", answer: "$-12$" },
        { label: "(3)", body: "$(+3) + (-7)$", answer: "$-4$" },
        { label: "(4)", body: "$(-2) + (+6)$", answer: "$4$" },
        { label: "(5)", body: "$(-2.1) + (+1.5)$", answer: "$-0.6$" },
      ],
    },
    {
      number: 3,
      heading: "正・負の数の加法・減法（足し算・引き算）",
      prompt: "次の式を計算せよ。",
      problems: [
        { label: "(1)", body: "$(+2) - (+5)$", answer: "$-3$" },
        { label: "(2)", body: "$(-3) - (+8)$", answer: "$-11$" },
        { label: "(3)", body: "$(+3) - (-5)$", answer: "$8$" },
        { label: "(4)", body: "$(-2) - (-3)$", answer: "$1$" },
        { label: "(5)", body: "$(-1) - (-0.11)$", answer: "$-0.89$" },
      ],
    },
    {
      number: 4,
      heading: "正・負の数の乗法・除法（かけ算・わり算）",
      prompt: "次の式を計算せよ。",
      problems: [
        { label: "(1)", body: "$(+2) \\times (+7)$", answer: "$14$" },
        { label: "(2)", body: "$(-3) \\times (-9)$", answer: "$27$" },
        { label: "(3)", body: "$(+3) \\times (-7)$", answer: "$-21$" },
        { label: "(4)", body: "$(-2) \\times (+6)$", answer: "$-12$" },
        {
          label: "(5)",
          body: "$(-2) \\times (+5) \\times (-3)$",
          answer: "$30$",
          hint: "負の数が 2 個なので積は正。",
        },
        {
          label: "(6)",
          body: "$(-3) \\times (-7) \\times (-2)$",
          answer: "$-42$",
          hint: "負の数が 3 個なので積は負。",
        },
      ],
    },
    {
      number: 5,
      heading: "正・負の数の乗法・除法（かけ算・わり算）",
      prompt: "次の式を計算せよ。",
      problems: [
        { label: "(1)", body: "$(+8) \\div (+2)$", answer: "$4$" },
        { label: "(2)", body: "$(-10) \\div (+8)$", answer: "$-\\dfrac{5}{4}$" },
        { label: "(3)", body: "$(+3) \\div (-6)$", answer: "$-\\dfrac{1}{2}$" },
        { label: "(4)", body: "$(-24) \\div (-15)$", answer: "$\\dfrac{8}{5}$" },
        {
          label: "(5)",
          body: "$(-1) \\div (-0.1) \\div (-2)$",
          answer: "$-5$",
          hint: "$(-1)\\div(-0.1)=10$，$10\\div(-2)=-5$。",
        },
      ],
    },
    {
      number: 6,
      heading: "加減乗除の混じった計算",
      prompt: "次の式を計算せよ。",
      problems: [
        { label: "(1)", body: "$(+8) - (-2) - (+3)$", answer: "$7$" },
        { label: "(2)", body: "$-10 + 2 + 5 - (-1)$", answer: "$-2$" },
        {
          label: "(3)",
          body: "$(+4) \\div (-8) + (-2.5) \\times (-3)$",
          answer: "$7$",
          hint: "$-0.5 + 7.5 = 7$。かけ算・わり算が先。",
        },
        { label: "(4)", body: "$(-24 + 13) \\times (-2)$", answer: "$22$" },
        { label: "(5)", body: "$1 - 1 \\times 2 + 1$", answer: "$0$" },
        { label: "(6)", body: "$(1 - 1) \\times 2 + 1$", answer: "$1$" },
        {
          label: "(7)",
          body: "$2 \\times 18 \\div 3 \\div 9$",
          answer: "$\\dfrac{4}{3}$",
          hint: "左から順に $36 \\div 3 = 12$，$12 \\div 9 = \\dfrac{4}{3}$。",
        },
        {
          label: "(8)",
          body: "$2 \\times 18 \\div (3 \\div 9)$",
          answer: "$108$",
          hint: "かっこの中が $\\dfrac{1}{3}$ なので $36 \\div \\dfrac{1}{3} = 108$。(7) と比べる。",
        },
        {
          label: "(9)",
          body: "$\\left(\\dfrac{2}{3} - \\dfrac{3}{4}\\right) \\times 24$",
          answer: "$-2$",
          hint: "$\\dfrac{2}{3}-\\dfrac{3}{4}=-\\dfrac{1}{12}$，$-\\dfrac{1}{12}\\times 24 = -2$。",
        },
        {
          label: "(10)",
          body: "$9 \\times (11 + 1 \\div 9)$",
          answer: "$100$",
          hint: "$9\\times 11 + 9\\times\\dfrac{1}{9} = 99 + 1$。",
        },
        {
          label: "(11)#",
          body: "$2024 \\times 2023 + 2024 \\times (-2024) - 2025 \\times 2026 - 2025 \\times (-2025)$",
          answer: "$-4049$",
          hint: "$2024(2023-2024) - 2025(2026-2025) = -2024 - 2025$。分配法則でまとめる。",
        },
      ],
    },
    {
      number: 7,
      heading: "累乗",
      prompt: "次の式を計算せよ。",
      problems: [
        { label: "(1)", body: "$2^3$", answer: "$8$" },
        { label: "(2)", body: "$(-2)^3$", answer: "$-8$" },
        {
          label: "(3)",
          body: "$-2^3$",
          answer: "$-8$",
          hint: "$-(2^3)$ の意味。(2) とは途中の意味が違う。",
        },
        {
          label: "(4)",
          body: "$(-2)^2 \\times (-5^2)$",
          answer: "$-100$",
          hint: "$4 \\times (-25) = -100$。$-5^2$ は $-(5^2)$。",
        },
        {
          label: "(5)",
          body: "$(-2 + 3 \\times 2)^2$",
          answer: "$16$",
          hint: "かっこの中が $4$ なので $4^2$。",
        },
      ],
    },
    {
      number: 8,
      heading: "累乗",
      prompt: "次の式の $\\square$ に当てはまる数を答えよ。",
      problems: [
        { label: "(1)", body: "$2^5 \\times 2^4 = 2^{\\square}$", answer: "$9$" },
        { label: "(2)", body: "$5^{10} \\div 5^8 = 5^{\\square}$", answer: "$2$" },
        { label: "(3)", body: "$2^5 \\times 3^5 = \\square^5$", answer: "$6$" },
        { label: "(4)", body: "$(2^5)^3 = 2^{\\square}$", answer: "$15$" },
        {
          label: "(5)",
          body: "$(2^3)^3 \\div 4^3 = 2^{\\square}$",
          answer: "$3$",
          hint: "$2^9 \\div 2^6 = 2^3$。$4^3 = (2^2)^3 = 2^6$ に直す。",
        },
      ],
    },
    {
      number: 9,
      heading: "文字式の表し方のルール",
      prompt: "次の式を計算せよ。",
      problems: [
        { label: "(1)", body: "$x \\times y \\times (-2)$", answer: "$-2xy$" },
        { label: "(2)", body: "$a \\times b \\times b \\div c$", answer: "$\\dfrac{ab^2}{c}$" },
        { label: "(3)", body: "$(-1) \\times x + y \\times 2$", answer: "$-x + 2y$" },
        { label: "(4)", body: "$x \\times x - x \\times (-2)$", answer: "$x^2 + 2x$" },
        { label: "(5)", body: "$\\dfrac{1}{2} \\times x \\times 3$", answer: "$\\dfrac{3}{2}x$" },
        {
          label: "(6)",
          body: "$10 \\div 3 + x \\times y \\times \\dfrac{2}{5}$",
          answer: "$\\dfrac{10}{3} + \\dfrac{2}{5}xy$",
        },
      ],
    },
    {
      number: 10,
      heading: "文字式の計算",
      prompt: "次の式を計算せよ。",
      problems: [
        { label: "(1)", body: "$2x + y - 4x + 7y$", answer: "$-2x + 8y$" },
        { label: "(2)", body: "$x + 2 - 3y - 2(x + 5)$", answer: "$-x - 3y - 8$" },
        {
          label: "(3)",
          body: "$x^2 + x + 1 - (2x^2 + 3x - 4)$",
          answer: "$-x^2 - 2x + 5$",
        },
        {
          label: "(4)",
          body: "$2(x^2 + 2xy + y^2) - 3(-x^2 - xy + y^2)$",
          answer: "$5x^2 + 7xy - y^2$",
        },
        {
          label: "(5)",
          body: "$\\dfrac{x + 2y}{3} - \\dfrac{3x + y + 1}{4}$",
          answer: "$\\dfrac{-5x + 5y - 3}{12}$",
          hint: "通分して $\\dfrac{4(x+2y) - 3(3x+y+1)}{12}$。",
        },
      ],
    },
    {
      number: 11,
      heading: "指数の計算",
      prompt: "次の式を計算せよ。",
      problems: [
        { label: "(1)", body: "$x^3 \\times x^2$", answer: "$x^5$" },
        {
          label: "(2)",
          body: "$(-y)^3 \\times y^4 \\div y^5$",
          answer: "$-y^2$",
          hint: "$(-y)^3 = -y^3$ なので $-y^{3+4-5}$。",
        },
        { label: "(3)", body: "$(-2xy)^3$", answer: "$-8x^3y^3$" },
        {
          label: "(4)",
          body: "$(3xy \\times yz)^2 \\div 2xyz$",
          answer: "$\\dfrac{9}{2}xy^3z$",
          hint: "$(3xy^2z)^2 = 9x^2y^4z^2$ を $2xyz$ でわる。",
        },
        {
          label: "(5)",
          body: "$(3xy^2z^3)^4 \\div x \\div \\left(-\\dfrac{3}{2}xyz\\right)^3$",
          answer: "$-24y^5z^9$",
          hint: "$81x^4y^8z^{12} \\div x \\div \\left(-\\dfrac{27}{8}x^3y^3z^3\\right)$。$81 \\times \\dfrac{8}{27} = 24$ で $x$ は約分し切れる。",
        },
      ],
    },
    {
      number: 12,
      heading: "文字式の利用（円周率）",
      note: "PDF では練習問題13の後に解説されている。",
      problems: [
        {
          label: "(1)",
          body: "円周率を $\\pi$ とする。半径 $r$ の円の周の長さ $l$ と面積 $S$ を $\\pi, r$ を用いて表せ。",
          answer: "$l = 2\\pi r,\\quad S = \\pi r^2$",
        },
        {
          label: "(2)",
          body: "半径 $r$，弧の長さが $l$ の扇形の面積を $l, r$ を用いて表せ。",
          answer: "$S = \\dfrac{1}{2}lr$",
          hint: "円全体 $\\pi r^2$ のうち，弧の割合 $\\dfrac{l}{2\\pi r}$ の分。",
        },
        {
          label: "(3)",
          body: "半径 $r$，母線の長さが $L$ の円錐の側面積を $\\pi, L, r$ を用いて表せ。",
          answer: "$S = \\pi r L$",
          hint: "側面は半径 $L$，弧の長さ $2\\pi r$ の扇形なので $\\dfrac{1}{2} \\cdot 2\\pi r \\cdot L$。",
        },
      ],
    },
    {
      number: 13,
      heading: "文字式の利用",
      problems: [
        {
          label: "",
          body: "日本において課税所得が 4000 万円以上の場合，課税所得の 45% から 480 万円引いた額の所得税がかかります。たとえば，10000 万円（1 億円）の課税所得がある場合には，$10000 \\times 0.45 - 480 = 4020$（万円）の所得税がかかります（払わなければ脱税になります）。将来あなたが $x$ 万円（ただし，$x \\geqq 4000$ とする）稼いだ場合，あなたにかかる所得税はいくらになりますか。$x$ を用いて答えなさい。",
          answer: "$0.45x - 480$（万円）",
        },
      ],
    },
    {
      number: 14,
      heading: "方程式",
      prompt: "次の方程式を解け。",
      problems: [
        { label: "(1)", body: "$x + 1 = 0$", answer: "$x = -1$" },
        { label: "(2)", body: "$3x = -9$", answer: "$x = -3$" },
        { label: "(3)", body: "$2x + 1 = -5$", answer: "$x = -3$" },
        {
          label: "(4)",
          body: "$-12 = 5(x + 1) - 7$",
          answer: "$x = -2$",
          hint: "$-12 = 5x - 2$ より $5x = -10$。",
        },
        {
          label: "(5)",
          body: "$2(x + 1) = -5x + 30$",
          answer: "$x = 4$",
          hint: "$2x + 2 = -5x + 30$ より $7x = 28$。",
        },
        {
          label: "(6)",
          body: "$\\dfrac{x + 1}{2} = \\dfrac{x}{5}$",
          answer: "$x = -\\dfrac{5}{3}$",
          hint: "両辺を 10 倍して $5(x+1) = 2x$。",
        },
        {
          label: "(7)",
          body: "$\\dfrac{2x - 1}{3} - \\dfrac{x + 1}{4} = 1$",
          answer: "$x = \\dfrac{19}{5}$",
          hint: "両辺を 12 倍して $4(2x-1) - 3(x+1) = 12$。",
        },
      ],
    },
    {
      number: 15,
      heading: "方程式",
      problems: [
        {
          label: "",
          body: "一次方程式 $7x = x + 3$ を次の解き方のように解いた。このとき，解き方の ① の式から ② の式へ変形してよい理由として，最も適切なものを，あとの ア〜エ からひとつ選び，記号で答えなさい。ただし，$\\boxed{a}$ には方程式の解が入るが，解を求める必要はない。\n\n【解き方】\n$7x = x + 3$\n$7x - x = 3$\n$6x = 3 \\quad \\cdots ①$\n$x = \\boxed{a} \\quad \\cdots ②$\n\nア　① の式の両辺から 3 をひいても等式は成り立つから，② の式へ変形してよい\nイ　① の式の両辺から 6 をひいても等式は成り立つから，② の式へ変形してよい\nウ　① の式の両辺を 3 でわっても等式は成り立つから，② の式へ変形してよい\nエ　① の式の両辺を 6 でわっても等式は成り立つから，② の式へ変形してよい",
          answer: "エ",
          hint: "$6x = 3$ の両辺を $x$ の係数 6 でわると $x = \\dfrac{1}{2}$ になる。",
        },
      ],
    },
    {
      number: 16,
      heading: "方程式",
      prompt: "方程式を用いて次の問題を解いてください。",
      problems: [
        {
          label: "(1)",
          body: "10% の食塩水 A がある。これに 5% の食塩水 400g を加えて，水を 100g 蒸発させたところ 8% の食塩水ができた。食塩水 A は最初何 g あったか答えよ。",
          answer: "$200$ g",
          hint: "A を $x$ g とすると，食塩は $0.1x + 20$，全体は $x + 300$。$0.1x + 20 = 0.08(x + 300)$ より $x = 200$。",
        },
        {
          label: "(2)",
          body: "チョコレートが何個かと，それを入れるための箱が何個かある。1 個の箱にチョコレートを 30 個ずつ入れたところ，すべての箱にチョコレートを入れてもチョコレートは 22 個余った。そこで，1 個の箱にチョコレートを 35 個ずつ入れていったところ，最後の箱はチョコレートが 32 個になった。このとき，箱の個数を求めなさい。（茨城県）",
          answer: "$5$ 個",
          hint: "箱を $x$ 個とすると，チョコは $30x + 22$ 個。35 個ずつだと $35(x-1) + 32$ 個なので $35(x-1) + 32 = 30x + 22$ より $x = 5$。",
        },
      ],
    },
    {
      number: 17,
      heading: "不等式",
      prompt: "次の不等式を解け。また，不等式の解を数直線を用いて表せ。",
      problems: [
        { label: "(1)", body: "$x + 4 > 2$", answer: "$x > -2$" },
        { label: "(2)", body: "$3x < -9$", answer: "$x < -3$" },
        {
          label: "(3)",
          body: "$-2x + 1 \\leqq -5$",
          answer: "$x \\geqq 3$",
          hint: "負の数でわるので不等号の向きが変わる。",
        },
        {
          label: "(4)",
          body: "$-17 \\geqq 5(x + 1) - 2$",
          answer: "$x \\leqq -4$",
          hint: "$-17 \\geqq 5x + 3$ より $5x \\leqq -20$。",
        },
        {
          label: "(5)",
          body: "$2(x - 6) > -5x + 30$",
          answer: "$x > 6$",
          hint: "$2x - 12 > -5x + 30$ より $7x > 42$。",
        },
        {
          label: "(6)",
          body: "$\\dfrac{x + 1}{2} \\leqq \\dfrac{2x - 1}{5}$",
          answer: "$x \\leqq -7$",
          hint: "両辺を 10 倍して $5(x+1) \\leqq 2(2x-1)$。",
        },
        {
          label: "(7)",
          body: "$\\dfrac{2x - 1}{3} - \\dfrac{x - 1}{4} > -1$",
          answer: "$x > -\\dfrac{11}{5}$",
          hint: "両辺を 12 倍して $4(2x-1) - 3(x-1) > -12$。",
        },
      ],
    },
    {
      number: 18,
      heading: "不等式（連立）",
      prompt: "次の不等式を解け。また，不等式の解を数直線を用いて表せ。",
      problems: [
        {
          label: "(1)",
          body: "$\\begin{cases} 5x + 4 > 2x - 2 \\\\ -x + 4 > 2 \\end{cases}$",
          answer: "$-2 < x < 2$",
          hint: "それぞれ $x > -2$ と $x < 2$。両方を満たす範囲が答え。",
        },
        {
          label: "(2)",
          body: "$\\begin{cases} 3x + 4 \\geqq 2 \\\\ -3x + 4 < x + 10 \\end{cases}$",
          answer: "$x \\geqq -\\dfrac{2}{3}$",
          hint: "それぞれ $x \\geqq -\\dfrac{2}{3}$ と $x > -\\dfrac{3}{2}$。狭いほうが答え。",
        },
      ],
    },
    {
      number: 19,
      heading: "座標平面とグラフ",
      prompt: "座標平面上に次の点の位置をかきなさい。",
      problems: [
        {
          label: "(1)",
          body: "$\\mathrm{A}(3, 2)$",
          answer: "原点から右へ 3，上へ 2 の点（第 1 象限）",
          figure: { max: 6, points: [{ x: 3, y: 2, label: "A" }] },
        },
        {
          label: "(2)",
          body: "$\\mathrm{B}(-2, 1)$",
          answer: "原点から左へ 2，上へ 1 の点（第 2 象限）",
          figure: { max: 6, points: [{ x: -2, y: 1, label: "B" }] },
        },
        {
          label: "(3)",
          body: "$\\mathrm{C}(0, 5)$",
          answer: "$y$ 軸上，原点から上へ 5 の点",
          figure: { max: 6, points: [{ x: 0, y: 5, label: "C" }] },
        },
        {
          label: "(4)",
          body: "$\\mathrm{D}(-5, -5)$",
          answer: "原点から左へ 5，下へ 5 の点（第 3 象限）",
          figure: { max: 6, points: [{ x: -5, y: -5, label: "D" }] },
        },
      ],
    },
    {
      number: 20,
      heading: "比例とそのグラフ",
      prompt: "座標平面上に次の比例のグラフをかきなさい。",
      problems: [
        {
          label: "(1)",
          body: "$y = x$",
          answer: "原点と $(1, 1)$ を通る右上がりの直線",
          figure: { lines: [{ a: 1 }], points: [{ x: 1, y: 1 }] },
        },
        {
          label: "(2)",
          body: "$y = 2x$",
          answer: "原点と $(1, 2)$ を通る右上がりの直線",
          figure: { lines: [{ a: 2 }], points: [{ x: 1, y: 2 }] },
        },
        {
          label: "(3)",
          body: "$y = -x$",
          answer: "原点と $(1, -1)$ を通る右下がりの直線",
          figure: { lines: [{ a: -1 }], points: [{ x: 1, y: -1 }] },
        },
        {
          label: "(4)",
          body: "$y = -3x$",
          answer: "原点と $(1, -3)$ を通る右下がりの直線",
          figure: { lines: [{ a: -3 }], points: [{ x: 1, y: -3 }] },
        },
        {
          label: "(5)",
          body: "$y = \\dfrac{1}{2}x$",
          answer: "原点と $(2, 1)$ を通る右上がりの直線",
          figure: { lines: [{ a: 0.5 }], points: [{ x: 2, y: 1 }] },
        },
        {
          label: "(6)",
          body: "$y = -\\dfrac{2}{3}x$",
          answer: "原点と $(3, -2)$ を通る右下がりの直線",
          figure: { lines: [{ a: -2 / 3 }], points: [{ x: 3, y: -2 }] },
        },
      ],
    },
    {
      number: 21,
      heading: "反比例とそのグラフ",
      prompt: "座標平面上に次の反比例のグラフをかきなさい。",
      problems: [
        {
          label: "(1)",
          body: "$y = \\dfrac{1}{x}$",
          answer: "$(1, 1), (2, \\tfrac{1}{2}), (-1, -1)$ などを通る双曲線（第 1・第 3 象限）",
          figure: {
            curves: [{ k: 1 }],
            points: [
              { x: 1, y: 1 },
              { x: -1, y: -1 },
            ],
          },
        },
        {
          label: "(2)",
          body: "$y = \\dfrac{2}{x}$",
          answer: "$(1, 2), (2, 1), (-1, -2)$ などを通る双曲線（第 1・第 3 象限）",
          figure: {
            curves: [{ k: 2 }],
            points: [
              { x: 1, y: 2 },
              { x: 2, y: 1 },
            ],
          },
        },
        {
          label: "(3)",
          body: "$y = -\\dfrac{1}{x}$",
          answer: "$(1, -1), (-1, 1)$ などを通る双曲線（第 2・第 4 象限）",
          figure: {
            curves: [{ k: -1 }],
            points: [
              { x: 1, y: -1 },
              { x: -1, y: 1 },
            ],
          },
        },
      ],
    },
    {
      number: 22,
      heading: "比例・反比例",
      problems: [
        {
          label: "(1)",
          body: "$y$ は $x$ に比例し，$x = -2$ のとき $y = 10$ である。$x$ と $y$ の関係を式に表しなさい。（徳島県）",
          answer: "$y = -5x$",
          hint: "$y = ax$ に代入して $10 = -2a$ より $a = -5$。",
        },
        {
          label: "(2)",
          body: "$y$ は $x$ に反比例し，$x = 3$ のとき $y = 2$ である。$y$ を $x$ の式に表しなさい。（山口県）",
          answer: "$y = \\dfrac{6}{x}$",
          hint: "$y = \\dfrac{a}{x}$ に代入して $2 = \\dfrac{a}{3}$ より $a = 6$。",
        },
      ],
    },
  ],
  代数2: [
    {
      number: 1,
      heading: "多項式の計算",
      prompt: "次の式は何次式か答えよ。",
      problems: [
        { label: "(1)", body: "$2x^2 + x + 1$", answer: "2 次式" },
        { label: "(2)", body: "$x + y^3 + y^2 + 2y - 1$", answer: "3 次式" },
        { label: "(3)", body: "$x + y + z + 1$", answer: "1 次式" },
        {
          label: "(4)",
          body: "$x^2y^2 + 2xy + 1 - z^2$",
          answer: "4 次式",
          hint: "$x^2y^2$ は文字を合わせて 4 個かけているので 4 次。各項の次数のうち，もっとも大きいものがその式の次数。",
        },
      ],
    },
    {
      number: 2,
      heading: "等式の変形",
      prompt: "次の等式を [ ] の中の文字について解け。",
      problems: [
        {
          label: "(1)",
          body: "$2x - 7y = 1$　[$x$]",
          answer: "$x = \\dfrac{7y + 1}{2}$",
        },
        {
          label: "(2)",
          body: "$2x - 7y = 1$　[$y$]",
          answer: "$y = \\dfrac{2x - 1}{7}$",
          hint: "$-7y = 1 - 2x$ の両辺を $-7$ で割る。符号を間違えないように。",
        },
        {
          label: "(3)",
          body: "$2xy = 1$　[$y$]",
          answer: "$y = \\dfrac{1}{2x}$",
        },
        {
          label: "(4)",
          body: "$\\dfrac{2x}{3} - \\dfrac{5y + 1}{4} = 1$　[$y$]",
          answer: "$y = \\dfrac{8x - 15}{15}$",
          hint: "両辺を 12 倍して $8x - 3(5y + 1) = 12$，整理して $-15y = 15 - 8x$。",
        },
      ],
    },
    {
      number: 3,
      heading: "式による証明",
      problems: [
        {
          label: "",
          body: "連続する 3 つの整数の和が 3 の倍数となることを証明せよ。",
          answer:
            "（証明）連続する 3 つの整数は，整数 $n$ を用いて $n - 1,\\ n,\\ n + 1$ と表せる。\nこのとき和は\n$(n - 1) + n + (n + 1) = 3n$\nとなり，$n$ は整数だから $3n$ は 3 の倍数である。（証明終わり）",
          hint: "真ん中を $n$ とおくのがコツ。$n,\\ n+1,\\ n+2$ とおいても和は $3n + 3 = 3(n + 1)$ でよい。",
        },
      ],
    },
    {
      number: 4,
      heading: "式による証明",
      problems: [
        {
          label: "",
          body: "2 桁の正の整数 $X$ と整数 $X$ の 1 の位と 10 の位を入れ替えた数 $Y$ の和 $X + Y$ は 11 の倍数となることを証明せよ。",
          answer:
            "（証明）$X$ の十の位の数を $a$，一の位の数を $b$ とすると\n$X = 10a + b,\\quad Y = 10b + a$\nと表せる。このとき\n$X + Y = 11a + 11b = 11(a + b)$\nとなり，$a + b$ は整数だから $X + Y$ は 11 の倍数である。（証明終わり）",
          hint: "2 桁の数は「十の位 $\\times 10$ ＋ 一の位」。$a$ は 1〜9，$b$ は 0〜9 の整数。",
        },
      ],
    },
    {
      number: 5,
      heading: "式による証明",
      problems: [
        {
          label: "",
          body: "3 桁の正の整数（自然数）$X$ の各位の数の和が 3 の倍数であるとき，整数 $X$ も 3 の倍数であることを示せ。",
          answer:
            "（証明）$X$ の百の位・十の位・一の位の数を $a,\\ b,\\ c$ とすると $X = 100a + 10b + c$ と表せる。これを\n$X = 99a + 9b + (a + b + c) = 3(33a + 3b) + (a + b + c)$\nと変形する。各位の数の和 $a + b + c$ は 3 の倍数なので，整数 $k$ を用いて $a + b + c = 3k$ とおける。よって\n$X = 3(33a + 3b + k)$\nとなり，$33a + 3b + k$ は整数だから $X$ は 3 の倍数である。（証明終わり）",
          hint: "$100 = 99 + 1$，$10 = 9 + 1$ と分ける。$99a + 9b$ はいつでも 3 の倍数なので，残りの $a + b + c$ だけが効いてくる。",
        },
      ],
    },
    {
      number: 6,
      heading: "連立方程式",
      prompt: "次の連立方程式を解け。",
      problems: [
        {
          label: "(1)",
          body: "$3x - 4y = 5$，$y = -x + 4$",
          answer: "$x = 3,\\ y = 1$",
          hint: "$y = -x + 4$ を上の式に代入（代入法）。$3x - 4(-x + 4) = 5$ より $7x = 21$。",
        },
        {
          label: "(2)",
          body: "$-x + 3y = 7$，$5x - 2y = 4$",
          answer: "$x = 2,\\ y = 3$",
          hint: "上の式を 5 倍して足すと $x$ が消える。$13y = 39$。",
        },
        {
          label: "(3)",
          body: "$-2x + 3y = -4$，$3x + 4y = 23$",
          answer: "$x = 5,\\ y = 2$",
          hint: "上を 3 倍，下を 2 倍して足すと $x$ が消える。$17y = 34$。",
        },
        {
          label: "(4)",
          body: "$2x + 3y - 5 = x + y - 2 = 3x + 2y - 7$",
          answer: "$x = \\dfrac{7}{3},\\ y = \\dfrac{1}{3}$",
          hint: "$A = B = C$ は $A = B$ と $B = C$ の 2 本に分ける。$x + 2y = 3$ と $2x + y = 5$ になる。",
        },
        {
          label: "(5)",
          body: "$\\dfrac{x}{3} + \\dfrac{y}{4} = 1$，$\\dfrac{x - 1}{2} + y = 2$",
          answer: "$x = \\dfrac{9}{5},\\ y = \\dfrac{8}{5}$",
          hint: "分母をはらって $4x + 3y = 12$ と $x + 2y = 5$。答えが分数になる連立方程式もある。",
        },
      ],
    },
    {
      number: 7,
      heading: "連立方程式",
      prompt: "次の連立方程式を解け。",
      problems: [
        {
          label: "(1)",
          body: "$3x + 2y - z = -1$，$x + y + z = 3$，$x - 3y - 2z = 2$",
          answer: "$x = 2,\\ y = -2,\\ z = 3$",
          hint: "まず $z$ を消して 2 文字にする。1 番目＋2 番目で $4x + 3y = 2$，2 番目の 2 倍＋3 番目で $3x - y = 8$。",
        },
        {
          label: "(2)",
          body: "$x + y = 4$，$y + z = 2$，$z + x = 8$",
          answer: "$x = 5,\\ y = -1,\\ z = 3$",
          hint: "3 本すべてを足すと $2(x + y + z) = 14$ より $x + y + z = 7$。あとは各式を引けばよい。",
        },
      ],
    },
    {
      number: 8,
      heading: "連立方程式",
      note: "千葉県",
      problems: [
        {
          label: "",
          body: "$x,\\ y$ についての連立方程式 $-ax + 3y = 2$，$2bx + ay = -1$ の解が $x = 1,\\ y = -1$ であるとき，$a,\\ b$ の値を求めなさい。",
          answer: "$a = -5,\\ b = -3$",
          hint: "解がわかっているので代入する。1 本目は $-a - 3 = 2$ より $a = -5$。これを 2 本目 $2b + a \\times (-1) = -1$ に入れる。",
        },
      ],
    },
    {
      number: 9,
      heading: "連立方程式",
      note: "(1) の原文は「駅を出発してから駅につくまで」だが，「家に着くまで」の誤記として解いている。",
      problems: [
        {
          label: "(1)",
          body: "優希さんが駅から駐輪場まで歩いて行き，駐輪場から自転車に乗って家に帰ります。駅から家までは合計 1830 m です。優希さんは徒歩のときは分速 100 m，自転車に乗っているときは分速 280 m で移動するものとします。駅を出発してから家に着くまで，7 分 30 秒かかりました。駅から駐輪場までの距離を求めなさい。",
          answer: "$150$ m",
          hint: "歩いた距離を $x$ m，自転車の距離を $y$ m とすると，$x + y = 1830$ と $\\dfrac{x}{100} + \\dfrac{y}{280} = 7.5$。7 分 30 秒を 7.5 分に直すのを忘れずに。",
        },
        {
          label: "(2)",
          body: "サクラさんは 1 個 80 円のみかん，1 個 120 円のりんご，1 個 160 円の梨を合わせて 47 個買ったところ代金は 6280 円でした。買ったみかんと梨の個数の比が 1 : 3 のとき，りんごの個数を求めよ。",
          answer: "$15$ 個",
          hint: "比が $1 : 3$ なので，みかんを $m$ 個とすると梨は $3m$ 個。りんごを $r$ 個として $4m + r = 47$，$80m + 120r + 160 \\times 3m = 6280$。（みかん 8 個，りんご 15 個，梨 24 個）",
        },
      ],
    },
    {
      number: 10,
      heading: "横軸・縦軸に平行な直線",
      prompt: "座標平面上に次の式が表すグラフをかきなさい。",
      problems: [
        {
          label: "(1)",
          body: "$y = 1$",
          answer: "点 $(0, 1)$ を通り，$x$ 軸に平行な横の直線",
          hint: "$x$ についての条件がないので，$x$ はどんな値でもよい。$y$ だけが 1 に決まっている。",
          figure: { lines: [{ y: 1 }] },
        },
        {
          label: "(2)",
          body: "$x = -1$",
          answer: "点 $(-1, 0)$ を通り，$y$ 軸に平行な縦の直線",
          figure: { lines: [{ x: -1 }] },
        },
      ],
    },
    {
      number: 11,
      heading: "1次関数",
      prompt: "座標平面上に次の関数のグラフをかきなさい。",
      problems: [
        {
          label: "(1)",
          body: "$y = 2x$",
          answer: "原点と点 $(1, 2)$ を通る直線",
          figure: { lines: [{ a: 2 }], points: [{ x: 1, y: 2 }] },
        },
        {
          label: "(2)",
          body: "$y = 2x + 1$",
          answer: "点 $(0, 1)$ と点 $(1, 3)$ を通る直線",
          hint: "$y = 2x$ のグラフを $y$ 方向に $+1$ だけ動かしたもの。",
          figure: {
            lines: [{ a: 2, b: 1 }],
            points: [
              { x: 0, y: 1 },
              { x: 1, y: 3 },
            ],
          },
        },
      ],
    },
    {
      number: 12,
      heading: "1次関数",
      prompt: "座標平面上に次の関数のグラフをかきなさい。",
      problems: [
        {
          label: "(1)",
          body: "$y = 2x - 1$",
          answer: "点 $(0, -1)$ と点 $(1, 1)$ を通る直線",
          figure: {
            lines: [{ a: 2, b: -1 }],
            points: [
              { x: 0, y: -1 },
              { x: 1, y: 1 },
            ],
          },
        },
        {
          label: "(2)",
          body: "$y = -x + 5$",
          answer: "点 $(0, 5)$ と点 $(5, 0)$ を通る直線",
          figure: {
            max: 6,
            lines: [{ a: -1, b: 5 }],
            points: [
              { x: 0, y: 5 },
              { x: 5, y: 0 },
            ],
          },
        },
        {
          label: "(3)",
          body: "$y = \\dfrac{1}{3}x + 2$",
          answer: "点 $(0, 2)$ と点 $(3, 3)$ を通る直線",
          hint: "傾きが分数のときは，$x$ が 3 増えると $y$ が 1 増える点を探すと，方眼の交点が使える。",
          figure: {
            max: 6,
            lines: [{ a: 1 / 3, b: 2 }],
            points: [
              { x: 0, y: 2 },
              { x: 3, y: 3 },
            ],
          },
        },
      ],
    },
    {
      number: 13,
      heading: "傾きと切片",
      prompt: "次の 1 次関数のグラフの傾きと切片を答えよ。",
      problems: [
        {
          label: "(1)",
          body: "$y = 2x - 1$",
          answer: "傾き $2$，切片 $-1$",
        },
        {
          label: "(2)",
          body: "$y = -(x - 1) + 5$",
          answer: "傾き $-1$，切片 $6$",
          hint: "かっこをはずして $y = -x + 6$ の形にしてから読む。",
        },
        {
          label: "(3)",
          body: "$y = \\dfrac{x + 2}{3}$",
          answer: "傾き $\\dfrac{1}{3}$，切片 $\\dfrac{2}{3}$",
          hint: "$y = \\dfrac{1}{3}x + \\dfrac{2}{3}$ と分けて書く。",
        },
      ],
    },
    {
      number: 14,
      heading: "1次関数",
      prompt: "次の方程式のグラフをかきなさい。",
      problems: [
        {
          label: "(1)",
          body: "$2x + 3y = 6$",
          answer: "点 $(0, 2)$ と点 $(3, 0)$ を通る直線（$y = -\\dfrac{2}{3}x + 2$）",
          hint: "$y = 〜$ の形に直してもよいが，$x = 0$ のとき $y = 2$，$y = 0$ のとき $x = 3$ と，軸との交点を 2 つ出すのが速い。",
          figure: {
            max: 6,
            lines: [{ a: -2 / 3, b: 2 }],
            points: [
              { x: 0, y: 2 },
              { x: 3, y: 0 },
            ],
          },
        },
        {
          label: "(2)",
          body: "$2y + 4 = 0$",
          answer: "点 $(0, -2)$ を通り，$x$ 軸に平行な横の直線（$y = -2$）",
          figure: { lines: [{ y: -2 }] },
        },
        {
          label: "(3)",
          body: "$3x - 2 = 0$",
          answer: "点 $\\left(\\dfrac{2}{3},\\ 0\\right)$ を通り，$y$ 軸に平行な縦の直線（$x = \\dfrac{2}{3}$）",
          figure: { lines: [{ x: 2 / 3 }] },
        },
      ],
    },
    {
      number: 15,
      heading: "1次関数",
      problems: [
        {
          label: "(1)",
          body: "傾きが $-2$，切片が $5$ の直線の方程式を求めよ。",
          answer: "$y = -2x + 5$",
        },
        {
          label: "(2)",
          body: "直線 $y = 2x - 1$ と平行で，点 $(-5, -1)$ を通る直線の方程式を求めよ。",
          answer: "$y = 2x + 9$",
          hint: "平行なら傾きは同じなので $y = 2x + b$。$(-5, -1)$ を代入して $-1 = -10 + b$。",
        },
        {
          label: "(3)",
          body: "2 点 P$(-1, 3)$，Q$(2, -3)$ を通る直線の方程式を求めよ。",
          answer: "$y = -2x + 1$",
          hint: "傾きは $\\dfrac{-3 - 3}{2 - (-1)} = -2$。あとは片方の点を代入して切片を出す。",
        },
      ],
    },
    {
      number: 16,
      heading: "1次関数",
      problems: [
        {
          label: "",
          body: "3 点 A$(1, 3)$，B$(-2, -3)$，C$(a, 10)$ が同じ直線上にあるとき，$a$ の値を求めよ。",
          answer: "$a = \\dfrac{9}{2}$",
          hint: "まず A，B を通る直線を求めると $y = 2x + 1$。これに $y = 10$ を代入する。",
        },
      ],
    },
    {
      number: 17,
      heading: "1次関数",
      problems: [
        {
          label: "",
          body: "2 直線 $x + 2y = 5$，$3x - y + 1 = 0$ の交点の座標を求めよ。",
          answer: "$\\left(\\dfrac{3}{7},\\ \\dfrac{16}{7}\\right)$",
          hint: "交点は「両方の式を満たす点」なので，2 本を連立方程式として解けばよい。",
        },
      ],
    },
    {
      number: 18,
      heading: "1次関数",
      prompt: "2 点 A$(3, 3)$，B$(3, 8)$ を両端とする線分 AB がある。次の問いに答えよ。",
      problems: [
        {
          label: "(1)",
          body: "直線 $y = 2x + b$ が線分 AB と共有点をもつとき，$b$ のとりうる値の範囲を答えよ。",
          answer: "$-3 \\leqq b \\leqq 2$",
          hint: "線分 AB は $x = 3$ の上にある。$x = 3$ のとき直線の $y$ は $6 + b$ なので，$3 \\leqq 6 + b \\leqq 8$。",
          figure: {
            max: 10,
            lines: [
              { a: 2, b: -3, guide: true },
              { a: 2, b: 2, guide: true },
            ],
            segments: [{ from: [3, 3], to: [3, 8] }],
          },
        },
        {
          label: "(2)",
          body: "直線 $y = ax + 5$ が線分 AB と共有点をもつとき，$a$ のとりうる値の範囲を答えよ。",
          answer: "$-\\dfrac{2}{3} \\leqq a \\leqq 1$",
          hint: "こちらは点 $(0, 5)$ を軸に回る直線。$x = 3$ のとき $y = 3a + 5$ なので，$3 \\leqq 3a + 5 \\leqq 8$。",
          figure: {
            max: 10,
            lines: [
              { a: -2 / 3, b: 5, guide: true },
              { a: 1, b: 5, guide: true },
            ],
            segments: [{ from: [3, 3], to: [3, 8] }],
          },
        },
      ],
    },
    {
      number: 19,
      heading: "総合演習",
      note: "広島県",
      problems: [
        {
          label: "",
          body: "2 桁の自然数があります。この自然数の十の位の数と一の位の数を入れかえた自然数をつくります。このとき，もとの自然数を 4 倍した数と，入れかえた自然数を 5 倍した数の和は，9 の倍数になります。このわけを，もとの自然数の十の位の数を $a$，一の位の数を $b$ として，$a$ と $b$ を使った式を用いて説明しなさい。",
          answer:
            "（説明）もとの自然数は $10a + b$，入れかえた自然数は $10b + a$ と表せる。このとき\n$4(10a + b) + 5(10b + a) = 40a + 4b + 50b + 5a = 45a + 54b = 9(5a + 6b)$\nとなり，$5a + 6b$ は整数だから，この和は 9 の倍数である。",
          hint: "最後に $9 \\times$（整数）の形になったことを書くまでが説明。$45 = 9 \\times 5$，$54 = 9 \\times 6$。",
        },
      ],
    },
    {
      number: 20,
      heading: "総合演習",
      note: "高知県",
      problems: [
        {
          label: "",
          body: "2 つの方程式 $3x + 2y + 16 = 0$，$2x - y + 6 = 0$ のグラフの交点が，方程式 $ax + y + 10 = 0$ のグラフ上にある。このとき，$a$ を求めなさい。",
          answer: "$a = 2$",
          hint: "先に交点を出す。$y = 2x + 6$ を代入して $7x = -28$ より交点は $(-4, -2)$。これを 3 本目に入れて $-4a + 8 = 0$。",
        },
      ],
    },
    {
      number: 21,
      heading: "総合演習",
      note: "栃木県。途中の計算も書くこと。",
      problems: [
        {
          label: "",
          body: "ある観光地で，大人 2 人と子ども 5 人がロープウェイに乗車したところ，運賃の合計は 3800 円であった。また，大人 5 人と子ども 10 人が同じロープウェイに乗車したところ全員分の運賃が 2 割引となる団体割引が適用され，運賃は 6800 円だった。このとき，大人 1 人の割引前の運賃を $x$ 円，子ども 1 人の運賃を $y$ 円として連立方程式をつくり，大人 1 人と子ども 1 人の割引前の運賃をそれぞれ求めなさい。ただし，途中の計算も書くこと。",
          answer:
            "大人 1 人 $900$ 円，子ども 1 人 $400$ 円\n（式）$2x + 5y = 3800$，$0.8(5x + 10y) = 6800$\n2 本目より $5x + 10y = 8500$，すなわち $x + 2y = 1700$。\nこれを 1 本目に代入して $2(1700 - 2y) + 5y = 3800$ より $y = 400$，$x = 900$。",
          hint: "2 割引は「もとの $0.8$ 倍」。割引後の 6800 円を $0.8$ で割って，割引前の 8500 円に戻すと扱いやすい。",
        },
      ],
    },
    {
      number: 22,
      heading: "総合演習",
      note: "京都府。原文には図が付いているが，本文の条件だけで解ける（4 点の座標はすべて求められる）。",
      prompt:
        "直線 $y = \\dfrac{1}{2}x + 2$ と直線 $y = -x + 5$ が点 A で交わっている。直線 $y = \\dfrac{1}{2}x + 2$ 上に，$x$ 座標が 10 である点 B をとり，点 B を通り，$y$ 軸に平行な直線と直線 $y = -x + 5$ との交点を C とする。また，直線 $y = -x + 5$ と $x$ 軸との交点を D とする。このとき，次の問いに答えよ。",
      problems: [
        {
          label: "(1)",
          body: "2 点 B，C の間の距離を求めよ。また，点 A と直線 BC との距離を求めよ。",
          answer: "BC $= 12$，点 A と直線 BC の距離 $= 8$",
          hint: "4 点は A$(2, 3)$，B$(10, 7)$，C$(10, -5)$，D$(5, 0)$。BC は $x = 10$ の縦の直線なので，距離は $y$ 座標の差 $7 - (-5)$，A からの距離は $x$ 座標の差 $10 - 2$。",
          figure: {
            max: 12,
            lines: [
              { a: 1 / 2, b: 2, guide: true },
              { a: -1, b: 5, guide: true },
            ],
            segments: [{ from: [10, 7], to: [10, -5] }],
            points: [
              { x: 2, y: 3, label: "A" },
              { x: 10, y: 7, label: "B" },
              { x: 10, y: -5, label: "C" },
              { x: 5, y: 0, label: "D" },
            ],
          },
        },
        {
          label: "(2)",
          body: "点 D を通り $\\triangle$ABC の面積を 2 等分にする直線の式を求めよ。",
          answer: "$y = \\dfrac{23}{25}x - \\dfrac{23}{5}$",
          hint: "$\\triangle$ABC の面積は $\\dfrac{1}{2} \\times 12 \\times 8 = 48$ なので，片側を 24 にしたい。点 D は辺 AC（直線 $y = -x + 5$）の上にあることに気づくのがポイント。辺 BC 上の点 P$(10,\\ p)$ をとると $\\triangle$DCP $= \\dfrac{1}{2}(p + 5) \\times 5 = 24$ より $p = \\dfrac{23}{5}$。D$(5, 0)$ と P を通る直線を求める。",
          figure: {
            max: 12,
            lines: [
              { a: 23 / 25, b: -23 / 5 },
              { a: 1 / 2, b: 2, guide: true },
              { a: -1, b: 5, guide: true },
            ],
            segments: [
              { from: [2, 3], to: [10, 7], guide: true },
              { from: [10, 7], to: [10, -5], guide: true },
              { from: [10, -5], to: [2, 3], guide: true },
            ],
            points: [
              { x: 5, y: 0, label: "D" },
              { x: 10, y: 23 / 5, label: "P" },
            ],
          },
        },
      ],
    },
    {
      number: 23,
      heading: "総合演習",
      note: "山形県。原文には図が付いているが，本文の条件だけで解ける（正方形の向きは B，C の座標から決まる）。",
      prompt:
        "① は関数 $y = \\dfrac{a}{x}$ のグラフ，② は関数 $y = bx$ のグラフである。① のグラフ上に $x$ 座標が 3 である点 A をとり，四角形 ABCD が正方形となるように，3 点 B，C，D をとると，2 点 B，C の座標はそれぞれ $(7, 2)$，$(7, 6)$ となった。このとき，次の問いに答えなさい。",
      problems: [
        {
          label: "(1)",
          body: "$a$ の値を求めなさい。",
          answer: "$a = 6$",
          hint: "BC $= 4$ なので正方形の 1 辺は 4。A は B から左に 4 動いた点で A$(3, 2)$。$2 = \\dfrac{a}{3}$ より。",
        },
        {
          label: "(2)",
          body: "関数 $y = bx$ のグラフが四角形 ABCD の辺上の点を通るとき，$b$ のとる値の範囲を，不等号を使って表しなさい。",
          answer: "$\\dfrac{2}{7} \\leqq b \\leqq 2$",
          hint: "$y = bx$ は原点を通る直線。いちばん寝かせたときが B$(7, 2)$ を通る $b = \\dfrac{2}{7}$，いちばん立てたときが D$(3, 6)$ を通る $b = 2$。",
          figure: {
            max: 8,
            lines: [{ a: 2 / 7 }, { a: 2 }],
            curves: [{ k: 6 }],
            segments: [
              { from: [3, 2], to: [7, 2], guide: true },
              { from: [7, 2], to: [7, 6], guide: true },
              { from: [7, 6], to: [3, 6], guide: true },
              { from: [3, 6], to: [3, 2], guide: true },
            ],
            points: [
              { x: 3, y: 2, label: "A" },
              { x: 7, y: 2, label: "B" },
              { x: 7, y: 6, label: "C" },
              { x: 3, y: 6, label: "D" },
            ],
          },
        },
      ],
    },
  ],
};

/** 大分類名と練習問題番号から本文を引く。登録がなければ null。 */
export function findProblemSet(
  categoryName: string,
  number: number,
): ProblemSet | null {
  return (
    PROBLEM_SETS[categoryName]?.find((s) => s.number === number) ?? null
  );
}
