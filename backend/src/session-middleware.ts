import { createMiddleware } from "hono/factory";
import { auth } from "./lib/auth.js";

export type Env = {
  Variables: {
    user: typeof auth.$Infer.Session.user;
  };
};

export const sessionMiddleware = createMiddleware<Env>(async (c, next) => {
  const session = await auth.api.getSession({
    headers: c.req.raw.headers,
  });

  if (!session) return c.json({ error: "ログインが必要です" }, 401);

  c.set("user", session.user);

  await next();
});
