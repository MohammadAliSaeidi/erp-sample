import {
	Aggregate as AggregateBase,
	AggregateId,
	createAggregateFactory,
	EntityValidationIssues,
} from "@/src/domain/core/entity";
import { DomainRequiredFieldError, DomainValidationCause } from "@/src/domain/core/errors/validation.error";
import { Store } from "../store/aggregates/store.aggregate";

// id: z.uuidv7(),
// name: z.string(),
// storeId: z.uuidv7(),
// grantsAll: z.boolean(),

export namespace Role {
	export type Data = Readonly<{ name: string; storeId: Store.Id; grantsAll: boolean }>;
	export type Tag = "StoreUser";
	export type Aggregate = AggregateBase<Data, Tag>;
	export type Id = AggregateId<Tag>;
	export const factory = createAggregateFactory<Data, Aggregate, Tag>({
		tag: "StoreUser",
		validate: (inputData): EntityValidationIssues => {
			const issues: DomainValidationCause[] = [];

			if (!inputData.name.trim()) issues.push(new DomainRequiredFieldError("name"));

			return issues;
		},
		build: (id, p) => ({ id, name: p.name.trim(), grantsAll: p.grantsAll, storeId: p.storeId }),
	});
	export const create = (p: Data): Aggregate => factory.create(p);
	export const rehydrate = (p: Data & { id: Id }): Aggregate => factory.fromPersistence(p);
}
