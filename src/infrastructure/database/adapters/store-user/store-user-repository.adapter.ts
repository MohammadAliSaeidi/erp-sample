import { brand } from "@/lib/brand";
import prisma from "@/lib/prisma";
import { StoreUserRepositoryPort } from "@/src/domain/store-user/store-user-repository.port";
import { StoreUser } from "@/src/domain/store-user/store-user.aggregate";
import { Store } from "@/src/domain/store/aggregates/store.aggregate";

export const prismaStoreUserRepositoryAdapter: StoreUserRepositoryPort = {
	findStoreUserByStoreAndUsername: async (storeId: Store.Id, username: string) => {
		const storeUser = await prisma.storeUser.findUnique({
			where: {
				storeId_username: { storeId, username },
			},
			select: {
				id: true,
				name: true,
				storeId: true,
				username: true,
				roleId: true,
				password: true,
				role: {
					select: {
						grantsAll: true,
					},
				},
			},
		});

		if (!storeUser) return null;

		return StoreUser.factory.create({
			...storeUser,
			storeId: brand(storeUser.storeId),
		});
	},
};
