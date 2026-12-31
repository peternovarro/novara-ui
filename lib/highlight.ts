import { createCssVariablesTheme, createHighlighter } from "shiki";

const theme = createCssVariablesTheme({ name: "novara", variablePrefix: "--code-" });
const highlighter = createHighlighter({ themes: [theme], langs: ["tsx", "css", "bash"] });

/** Runs at build time only, so no highlighter ships to the browser. */
export async function highlight(code: string, lang: string) {
  return (await highlighter).codeToHtml(code.trimEnd(), { lang, theme: "novara" });
}
