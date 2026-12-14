import { hasPermissions } from "@/modules/auth/domain/lib/has-permissions";
import { AuthContext } from "@/modules/auth/domain/types/auth-context.type";
import { Permission } from "@/modules/auth/domain/types/permission.type";
import { mapDomainError } from "@/src/application/shared/errors/map-domain-error";
import {
	UseCaseForbiddenError,
	UseCaseUnauthorizedError,
	UseCaseValidationError,
} from "@/src/application/shared/errors/use-case-errors";
import { ZodType } from "zod";
import { UsecaseDefinition, UsecaseInput, UsecaseResult } from "./use-case";

export interface RunUseCaseParams<
	TDef extends UsecaseDefinition<ZodType, unknown>,
> {
	useCase: TDef;
	input: unknown;
	authContext?: AuthContext | null;
}

export async function runUsecase<
	TDef extends UsecaseDefinition<ZodType, unknown>,
>(params: RunUseCaseParams<TDef>): Promise<UsecaseResult<TDef>> {
	try {
		const { useCase, input, authContext } = params;
		const parsed = useCase.inputSchema.safeParse(input);

		if (!parsed.success) throw new UseCaseValidationError(parsed.error);

		if (useCase.auth === "required") {
			if (!authContext) {
				throw new UseCaseUnauthorizedError(
					`Use Case ${useCase.key} requires authentication`,
				);
			}

			const userPermissions = (authContext.permissions ??
				[]) as Permission[];
			const hasRequiredPermissions =
				authContext.grantsAll ||
				hasPermissions(
					userPermissions,
					useCase.requiredPermissions,
				);

			if (!hasRequiredPermissions) {
				throw new UseCaseForbiddenError(
					`Use Case ${useCase.key} requires additional permissions`,
				);
			}

			return useCase.execute({
				input: parsed.data as UsecaseInput<TDef>,
				authContext,
			}) as Promise<UsecaseResult<TDef>>;
		}

		return useCase.execute({
			input: parsed.data as UsecaseInput<TDef>,
		}) as Promise<UsecaseResult<TDef>>;
	} catch (error) {
		mapDomainError(error);
	}
}
