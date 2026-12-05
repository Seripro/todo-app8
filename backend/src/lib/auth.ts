import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { db } from "../db/db.js"; // your drizzle instance
import * as schema from "../auth-schema.js";

export const auth = betterAuth({
  trustedOrigins: ["http://localhost:5173"],
  database: drizzleAdapter(db, {
    provider: "mysql", // or "pg", "sqlite"
    schema,
  }),
  emailAndPassword: {
    enabled: true,
  },
});
