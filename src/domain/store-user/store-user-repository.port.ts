import { LoginStoreUserDTO } from "@/src/application/auth/usecase/login.usecase";
import { Store } from "../store/aggregates/store.aggregate";
type StoreUser = LoginStoreUserDTO;

export type StoreUserRepositoryPort = {
	findStoreUserByStoreAndUsername: (storeId: Store.Id, username: string) => Promise<StoreUser | null>;
};
