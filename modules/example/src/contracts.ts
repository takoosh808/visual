import { z } from "zod";

export const quantity = z.int().nonnegative();
