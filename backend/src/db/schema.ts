import {
  boolean,
  int,
  mysqlTable,
  timestamp,
  varchar,
} from "drizzle-orm/mysql-core";
import { user } from "../auth-schema.js";

export const todosTable = mysqlTable("todos_table", {
  id: int().primaryKey().autoincrement(),
  userId: varchar("user_id", { length: 36 })
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  title: varchar({ length: 255 }).notNull(),
  completed: boolean().notNull(),
  createdAt: timestamp().notNull(),
});
