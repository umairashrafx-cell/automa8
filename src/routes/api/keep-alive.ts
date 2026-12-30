import { createFileRoute } from "@tanstack/react-router";

const headers = { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" };

/**
 * Called once a day by Vercel Cron (see vercel.json) so the free Supabase project isn't paused
 * for inactivity. Says only whether the database answered, never what is in it. If CRON_SECRET is
 * set in Vercel, only Vercel's own call is accepted.
 */
export const Route = createFileRoute("/api/keep-alive")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const secret = process.env["CRON_SECRET"];
        if (secret && request.headers.get("authorization") !== `Bearer ${secret}`) {
          return Response.json({ ok: false }, { status: 401, headers });
        }

        try {
          const { pingDatabase } = await import("@/lib/proposal.server");
          await pingDatabase();
          return Response.json({ ok: true }, { headers });
        } catch (error) {
          console.error("Database keep-alive failed", error);
          return Response.json({ ok: false }, { status: 503, headers });
        }
      },
    },
  },
});
