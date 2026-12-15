import { Store } from "../store/aggregates/store.aggregate";
import { StoreUser } from "./store-user.aggregate";

export type StoreUserRepositoryPort = {
	findStoreUserByStoreAndUsername: (storeId: Store.Id, username: string) => Promise<StoreUser.Aggregate | null>;
};
