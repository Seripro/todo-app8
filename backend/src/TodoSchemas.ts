import z from "zod";

export const TodoIdSchema = z.object({
  id: z.coerce.number().int(),
});

export const CreateTodoSchema = z.object({
  title: z.string().trim().min(1),
});

export const UpdateTodoSchema = z.object({
  completed: z.boolean(),
});

export type TodoId = z.infer<typeof TodoIdSchema>;
export type CreateTodo = z.infer<typeof CreateTodoSchema>;
export type UpdateTodo = z.infer<typeof UpdateTodoSchema>;
