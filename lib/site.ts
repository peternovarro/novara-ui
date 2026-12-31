export const SITE_NAME = "novara-ui";
export const SITE_URL = "https://ui.novarastudios.co.uk";
export const GITHUB_URL = "https://github.com/peternovarro/novara-ui";
export const installCommand = (...names: string[]) => `npx shadcn@latest add ${names.map((name) => `peternovarro/novara-ui/${name}`).join(" ")}`;
