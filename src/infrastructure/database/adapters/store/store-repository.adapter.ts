import prisma from "@/lib/prisma";
import { StoreRepositoryPort } from "@/src/domain/store/store-repository.port";
import { Slug } from "@/src/domain/store/value-objects/slug.vo";

export const prismaStoreRepositoryAdapter: StoreRepositoryPort = {
	findStoreBySlug: (storeSlug: Slug) => {
		return prisma.store.findUnique({
			where: { slug: storeSlug.value },
			select: { id: true, slug: true },
		});
	},
};
