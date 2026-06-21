@tailwind base;
@tailwind components;
@tailwind utilities;

/*
  Token rationale (see Phase 1 architecture doc):
  - Neutral slate base so the editor canvas and panels stay quiet and
    don't compete with whatever SVG content the user is working on.
  - A single deliberate accent (indigo) for primary actions and focus states.
  - A separate "selection" token (amber) reserved for canvas selection
    handles/bounding boxes in the editor, kept distinct from "primary" so
    UI actions and canvas-selection affordances never read as the same thing.
*/

@layer base {
  :root {
    --background: 0 0% 100%;
    --foreground: 240 10% 12%;

    --card: 0 0% 100%;
    --card-foreground: 240 10% 12%;

    --popover: 0 0% 100%;
    --popover-foreground: 240 10% 12%;

    --primary: 255 60% 56%;
    --primary-foreground: 0 0% 100%;

    --secondary: 240 5% 96%;
    --secondary-foreground: 240 10% 12%;

    --muted: 240 5% 96%;
    --muted-foreground: 240 4% 46%;

    --accent: 240 5% 94%;
    --accent-foreground: 240 10% 12%;

    --destructive: 0 72% 51%;
    --destructive-foreground: 0 0% 100%;

    --border: 240 6% 90%;
    --input: 240 6% 90%;
    --ring: 255 60% 56%;

    --canvas-bg: 240 14% 97%;
    --canvas-grid: 240 10% 88%;
    --selection: 38 92% 50%;

    --radius: 0.5rem;

    --font-sans: "Inter", system-ui, sans-serif;
    --font-mono: "JetBrains Mono", ui-monospace, monospace;
  }

  .dark {
    --background: 240 10% 7%;
    --foreground: 240 5% 92%;

    --card: 240 10% 9%;
    --card-foreground: 240 5% 92%;

    --popover: 240 10% 9%;
    --popover-foreground: 240 5% 92%;

    --primary: 255 70% 68%;
    --primary-foreground: 240 10% 9%;

    --secondary: 240 8% 14%;
    --secondary-foreground: 240 5% 92%;

    --muted: 240 8% 14%;
    --muted-foreground: 240 5% 60%;

    --accent: 240 8% 16%;
    --accent-foreground: 240 5% 92%;

    --destructive: 0 62% 50%;
    --destructive-foreground: 0 0% 100%;

    --border: 240 8% 18%;
    --input: 240 8% 18%;
    --ring: 255 70% 68%;

    --canvas-bg: 240 10% 11%;
    --canvas-grid: 240 8% 20%;
    --selection: 38 92% 58%;
  }
}

@layer base {
  * {
    @apply border-border;
  }
  body {
    @apply bg-background text-foreground antialiased;
  }
}
