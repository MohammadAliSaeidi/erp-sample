import { getAdminAccessTokenCookieName } from "@/constants/token-names";
import { brand } from "@/lib/brand";
import { AdminAccessTokenPayload } from "@/modules/shared/types/admin-access-token-payload";
import { LoginInputDTO } from "@/src/application/auth/usecase/login-input-dto.type";
import { NotFoundError, UnauthorizedError } from "@/src/application/core/errors/application.error";
import { defineUsecase } from "@/src/application/core/usecase/factories";
import type { BaseContext } from "@/src/application/core/usecase/types/context.types";
import { StoreUserRepositoryPort } from "@/src/domain/store-user/store-user-repository.port";
import { StoreRepositoryPort } from "@/src/domain/store/store-repository.port";
import { Slug } from "@/src/domain/store/value-objects/slug.vo";
import { Store } from "@/src/infrastructure/database/orm/prisma/generated/client";

export type LoginStoreDTO = Pick<Store, "id" | "slug">;

export type LoginStoreUserDTO = {
	storeUserId: string;
	name: string;
	storeId: string;
	username: string;
	password: string;
	roleId: string;
	deletedAt: Date | null;
	updatedAt: Date | null;
	grantsAll: boolean;
};

export interface LoginUsecaseDeps {
	storeRepository: Pick<StoreRepositoryPort, "findStoreBySlug">;
	storeUserRepository: Pick<StoreUserRepositoryPort, "findStoreUserByStoreAndUsername">;
	// (storeId: string, username: string) => Promise<LoginStoreUserDTO | null>;
	isPasswordMatch: (plainText: string, hashedText: string) => Promise<boolean>;
}

export interface LoginOperationResult {
	cookieName: string;
	tokenPayload: AdminAccessTokenPayload;
}

export const loginUsecase = defineUsecase<LoginInputDTO, LoginOperationResult, BaseContext, LoginUsecaseDeps>(
	async (input, _context, deps) => {
		const storeSlug = Slug.factory.create({
			value: input.storeSlug,
		});

		const store = await deps.storeRepository.findStoreBySlug(storeSlug);

		if (!store) {
			throw new NotFoundError("Store Not Found");
		}

		const storeUser = await deps.storeUserRepository.findStoreUserByStoreAndUsername(
			brand(store.id),
			input.username,
		);

		if (!storeUser) {
			throw new UnauthorizedError("Incorrect username or password");
		}

		const isValidCredentials = await deps.isPasswordMatch(input.password, storeUser.password);

		if (!isValidCredentials) {
			throw new UnauthorizedError("Incorrect username or password");
		}

		const cookieName = getAdminAccessTokenCookieName(input.storeSlug);
		const tokenPayload: AdminAccessTokenPayload = {
			sub: storeUser.storeUserId,
			adminId: brand(storeUser.storeUserId),
			storeId: brand(storeUser.storeId),
			storeSlug: input.storeSlug,
			grantsAll: storeUser.grantsAll,
			exp: new Date(Date.now() + 1000 * 60 * 60 * 24 * 30).getTime(),
			iat: Date.now(),
			username: storeUser.username,
			roleId: storeUser.roleId,
		};

		return {
			cookieName,
			tokenPayload,
		};
	},
);
