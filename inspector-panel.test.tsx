/**
 * Next.js 15 runs this once, automatically, when the server process
 * starts — before any request is handled. Added specifically to
 * diagnose/guard against the reported "Ready, then the process exits
 * with no visible error" symptom.
 *
 * Node.js's default behavior is to terminate the process on an
 * unhandled promise rejection — but ONLY if there are zero listeners
 * for the `unhandledRejection` event. Registering a handler ourselves
 * does two things: it stops that silent process-killing default, and
 * it logs whatever the actual error was, so if this *is* the cause,
 * the next `npm run dev` will print a real stack trace instead of
 * just disappearing.
 *
 * This is a best-effort diagnostic/resilience addition, not a
 * confirmed root-cause fix — see CHANGELOG.md for the full reasoning
 * and what to check if the server still exits after this.
 */
export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    process.on("unhandledRejection", (reason) => {
      console.error("[instrumentation] Unhandled promise rejection — process kept alive:", reason);
    });
    process.on("uncaughtException", (error) => {
      console.error("[instrumentation] Uncaught exception — process kept alive:", error);
    });
  }
}
