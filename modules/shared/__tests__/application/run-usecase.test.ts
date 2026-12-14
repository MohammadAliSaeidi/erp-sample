import { brand } from "@/lib/brand";
import { AuthContext } from "@/modules/auth/domain/types/auth-context.type";
import { Permission } from "@/modules/auth/domain/types/permission.type";
import { runUsecase } from "@/modules/shared/application/run-use-case";
import {
	buildAuthenticatedUsecase,
	buildPublicUsecase,
} from "@/modules/shared/application/use-case";
import {
	UseCaseForbiddenError,
	UseCaseUnauthorizedError,
	UseCaseValidationError,
} from "@/src/application/shared/errors/use-case-errors";
import z from "zod";

const READ_PERMISSION = "items:read" as Permission;

const AUTH_CONTEXT: AuthContext = {
	adminId: brand("admin-1"),
	storeId: brand("store-1"),
	storeSlug: "store-1",
	username: "admin-user",
	roleId: "role-1",
	grantsAll: false,
	sub: "admin-1",
	exp: 9999999999,
	iat: 0,
	permissions: [READ_PERMISSION],
};

describe("runOperation", () => {
	it("throws OperationValidationError for invalid input", async () => {
		const operation = buildPublicUsecase({
			key: "test.public",
			auth: "public",
			inputSchema: z.object({ value: z.number() }),
			execute: async ({ input }) => input.value,
		});

		await expect(
			runUsecase({
				useCase: operation,
				input: { value: "not-a-number" },
			}),
		).rejects.toBeInstanceOf(UseCaseValidationError);
	});

	it("throws OperationUnauthorizedError for authenticated operation without auth context", async () => {
		const operation = buildAuthenticatedUsecase({
			key: "test.auth-required",
			auth: "required",
			requiredPermissions: [READ_PERMISSION],
			inputSchema: z.object({ value: z.number() }),
			execute: async ({ input }) => input.value,
		});

		await expect(
			runUsecase({
				useCase: operation,
				input: { value: 2 },
			}),
		).rejects.toBeInstanceOf(UseCaseUnauthorizedError);
	});

	it("throws OperationForbiddenError when required permissions are missing", async () => {
		const operation = buildAuthenticatedUsecase({
			key: "test.forbidden",
			auth: "required",
			requiredPermissions: [READ_PERMISSION],
			inputSchema: z.object({ value: z.number() }),
			execute: async ({ input }) => input.value,
		});

		await expect(
			runUsecase({
				useCase: operation,
				input: { value: 2 },
				authContext: {
					...AUTH_CONTEXT,
					permissions: [],
				},
			}),
		).rejects.toBeInstanceOf(UseCaseForbiddenError);
	});

	it("executes an authenticated operation when permissions match", async () => {
		const operation = buildAuthenticatedUsecase({
			key: "test.success",
			auth: "required",
			requiredPermissions: [READ_PERMISSION],
			inputSchema: z.object({ value: z.number() }),
			execute: async ({ input, authContext }) => ({
				result: input.value * 2,
				storeId: authContext.storeId,
			}),
		});

		await expect(
			runUsecase({
				useCase: operation,
				input: { value: 4 },
				authContext: AUTH_CONTEXT,
			}),
		).resolves.toMatchObject({
			result: 8,
			storeId: "store-1",
		});
	});
});
