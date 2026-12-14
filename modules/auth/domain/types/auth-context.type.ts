import { Prettify } from "@/modules/shared/types/prettify.type";
import z from "zod";
import { adminAuthContextSchema } from "../schemas/auth-context.schema";

export type AuthContext = Prettify<z.infer<typeof adminAuthContextSchema>>;
