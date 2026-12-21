export type CodeToken = { text: string; color: string };

export const CODE_TOKENS: CodeToken[] = [
  { text: "const ", color: "var(--code-kw)" },
  { text: "riya", color: "var(--code-ident)" },
  { text: " = {", color: "var(--code-punct)" },
  { text: "\n", color: "" },
  { text: "  role:", color: "var(--code-key)" },
  { text: "      ", color: "" },
  { text: '"Full-Stack Software Engineer"', color: "var(--code-str)" },
  { text: ",", color: "var(--code-comma)" },
  { text: "\n", color: "" },
  { text: "  education:", color: "var(--code-key)" },
  { text: " ", color: "" },
  { text: '"B.Tech, Computer Science"', color: "var(--code-str)" },
  { text: ",", color: "var(--code-comma)" },
  { text: "\n", color: "" },
  { text: "  stack:", color: "var(--code-key)" },
  { text: "     [", color: "var(--code-punct)" },
  { text: '"Angular"', color: "var(--code-arr)" },
  { text: ", ", color: "var(--code-comma)" },
  { text: '"React"', color: "var(--code-arr)" },
  { text: ", ", color: "var(--code-comma)" },
  { text: '"Next.js"', color: "var(--code-arr)" },
  { text: ", ", color: "var(--code-comma)" },
  { text: '"Node"', color: "var(--code-arr)" },
  { text: "]", color: "var(--code-punct)" },
  { text: ",", color: "var(--code-comma)" },
  { text: "\n", color: "" },
  { text: "  loves:", color: "var(--code-key)" },
  { text: "     [", color: "var(--code-punct)" },
  { text: '"clean APIs"', color: "var(--code-arr)" },
  { text: ", ", color: "var(--code-comma)" },
  { text: '"great UX"', color: "var(--code-arr)" },
  { text: ", ", color: "var(--code-comma)" },
  { text: '"fast UIs"', color: "var(--code-arr)" },
  { text: "]", color: "var(--code-punct)" },
  { text: ",", color: "var(--code-comma)" },
  { text: "\n", color: "" },
  { text: "  currently:", color: "var(--code-key)" },
  { text: " ", color: "" },
  { text: '"Open to Full-Time Roles."', color: "var(--code-str)" },
  { text: ",", color: "var(--code-comma)" },
  { text: "\n", color: "" },
  { text: "};", color: "var(--code-punct)" },
];

export const TOKEN_RANGES = (() => {
  let pos = 0;
  return CODE_TOKENS.map((t) => {
    const start = pos;
    const end = pos + t.text.length;
    pos = end;
    return { ...t, start, end };
  });
})();

export const TOTAL_CHARS = TOKEN_RANGES[TOKEN_RANGES.length - 1].end;

export const LINE_COUNT = 7;
