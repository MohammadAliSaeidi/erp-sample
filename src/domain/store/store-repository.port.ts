import { LoginStoreDTO } from "@/src/application/auth/usecase/login.usecase";
import { Slug } from "./value-objects/slug.vo";

export type StoreRepositoryPort = {
	findStoreBySlug: (storeSlug: Slug) => Promise<LoginStoreDTO | null>;
};
