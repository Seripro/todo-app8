import { serve } from "@hono/node-server";
import { Hono } from "hono";
import { cors } from "hono/cors";
import "dotenv/config";
import { todosTable } from "./db/schema.js";
import { and, eq } from "drizzle-orm";
import { zValidator } from "@hono/zod-validator";
import {
  CreateTodoSchema,
  TodoIdSchema,
  UpdateTodoSchema,
} from "./TodoSchemas.js";
import { db } from "./db/db.js";
import { auth } from "./lib/auth.js";
import { sessionMiddleware, type Env } from "./session-middleware.js";

const app = new Hono<Env>();

app.use(
  "/*",
  cors({
    origin: "http://localhost:5173",
    credentials: true,
    allowMethods: ["GET", "POST", "DELETE", "OPTIONS", "PATCH"],
    allowHeaders: ["Content-Type"],
  }),
);

app.all("/api/auth/*", (c) => auth.handler(c.req.raw));

app.use("/api/todos/*", sessionMiddleware);

app.get("/", (c) => {
  return c.text("Hello Hono!");
});

app.get("/api/todos", async (c) => {
  try {
    const todos = await db
      .select()
      .from(todosTable)
      .where(eq(todosTable.userId, c.get("user").id));
    return c.json(todos);
  } catch {
    return c.json({ error: "Failed to fetch todos" }, 500);
  }
});

app.post(
  "/api/todos",
  zValidator("json", CreateTodoSchema, (result, c) => {
    if (!result.success) {
      return c.json({ error: result.error.issues[0].message }, 400);
    }
  }),
  async (c) => {
    try {
      const { title } = await c.req.valid("json");
      if (!title || !title.trim()) {
        return c.json({ error: "Title is required" }, 400);
      }
      const newTodo = {
        userId: c.get("user").id,
        title: title.trim(),
        completed: false,
        createdAt: new Date(),
      };
      const [inserted] = await db
        .insert(todosTable)
        .values(newTodo)
        .$returningId();
      const created = {
        id: inserted.id,
        ...newTodo,
      };
      return c.json(created, 201);
    } catch {
      return c.json({ error: "Failed to add todo" }, 500);
    }
  },
);

app.patch(
  "/api/todos/:id",
  zValidator("json", UpdateTodoSchema, (result, c) => {
    if (!result.success) {
      return c.json({ error: result.error.issues[0].message }, 400);
    }
  }),
  zValidator("param", TodoIdSchema, (result, c) => {
    if (!result.success) {
      return c.json({ error: result.error.issues[0].message }, 400);
    }
  }),
  async (c) => {
    try {
      const { id } = await c.req.valid("param");
      const { completed } = await c.req.valid("json");
      await db
        .update(todosTable)
        .set({
          completed: completed,
        })
        .where(
          and(eq(todosTable.id, id), eq(todosTable.userId, c.get("user").id)),
        );
      return c.json({ id: id, message: "Updated successfully" }, 200);
    } catch {
      return c.json({ error: "Failed to update todo" }, 500);
    }
  },
);

app.delete(
  "/api/todos/:id",
  zValidator("param", TodoIdSchema, (result, c) => {
    if (!result.success) {
      return c.json({ error: result.error.issues[0].message }, 400);
    }
  }),
  async (c) => {
    try {
      const strId = await c.req.param("id");
      const id = Number(strId);
      await db
        .delete(todosTable)
        .where(
          and(eq(todosTable.id, id), eq(todosTable.userId, c.get("user").id)),
        );
      return c.json({ id: id, message: "Deleted successfully" }, 200);
    } catch {
      return c.json({ error: "Failed to delete todo" }, 500);
    }
  },
);

serve(
  {
    fetch: app.fetch,
    port: 3000,
  },
  (info) => {
    console.log(`Server is running on http://localhost:${info.port}`);
  },
);
