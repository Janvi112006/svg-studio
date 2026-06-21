import { z } from "zod";

export const documentNameSchema = z.object({
  name: z.string().min(1, "Name is required").max(120),
});

export type DocumentNameInput = z.infer<typeof documentNameSchema>;
