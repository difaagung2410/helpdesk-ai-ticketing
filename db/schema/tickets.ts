import { pgTable, text, timestamp, uuid, varchar, enum as pgEnum } from "drizzle-orm/pg-core";
import { user } from "./auth";

export const ticketStatus = pgEnum('ticket_status', ['open', 'on-progress', 'resolved', 'done']);

export const ticket = pgTable("ticket", {
    id: uuid("id").primaryKey().defaultRandom(),
    title: varchar("title", { length: 255 }).notNull(),
    description: text("description").notNull(),
    status: ticketStatus("status").notNull().default('open'),
    userId: text("user_id")
        .notNull()
        .references(() => user.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at")
        .$defaultFn(() => new Date())
        .notNull(),
    updatedAt: timestamp("updated_at")
        .$defaultFn(() => new Date())
        .notNull(),
});