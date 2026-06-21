export const siteConfig = {
  name: "SVG Studio",
  description: "Design, generate, and export SVGs — visually or in code.",
};

export interface NavItem {
  title: string;
  href: string;
}

export const appNavItems: NavItem[] = [{ title: "Dashboard", href: "/dashboard" }];
