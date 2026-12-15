import { isHashMatch } from "@/lib/utils/hash/hash";
import type { LoginUsecaseDeps } from "@/src/application/auth/usecase/login.usecase";
import { prismaStoreUserRepositoryAdapter } from "@/src/infrastructure/database/adapters/store-user/store-user-repository.adapter";
import { prismaStoreRepositoryAdapter } from "@/src/infrastructure/database/adapters/store/store-repository.adapter";

export const loginDeps: LoginUsecaseDeps = {
	storeRepository: {
		findStoreBySlug: prismaStoreRepositoryAdapter.findStoreBySlug,
	},
	storeUserRepository: {
		findStoreUserByStoreAndUsername: prismaStoreUserRepositoryAdapter.findStoreUserByStoreAndUsername,
	},
	isPasswordMatch: isHashMatch,
};
