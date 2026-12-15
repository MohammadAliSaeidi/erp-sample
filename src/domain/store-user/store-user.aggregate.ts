import { Role } from "@/modules/admin/domain/role";
import {
	Aggregate as AggregateBase,
	AggregateId,
	createAggregateFactory,
	EntityValidationIssues,
} from "@/src/domain/core/entity";
import { DomainRequiredFieldError, DomainValidationCause } from "@/src/domain/core/errors/validation.error";
import { Store } from "../store/aggregates/store.aggregate";

export namespace StoreUser {
	export type Data = Readonly<{ name: string; storeId: Store.Id; username: string; password: string; roleId: Role }>;
	export type Tag = "StoreUser";
	export type Aggregate = AggregateBase<Data, Tag>;
	export type Id = AggregateId<Tag>;
	export const factory = createAggregateFactory<Data, Aggregate, Tag>({
		tag: "StoreUser",
		validate: (inputData): EntityValidationIssues => {
			const issues: DomainValidationCause[] = [];

			if (!inputData.name.trim()) issues.push(new DomainRequiredFieldError("name"));
			if (!inputData.username.trim()) issues.push(new DomainRequiredFieldError("username"));
			if (!inputData.password.trim()) issues.push(new DomainRequiredFieldError("password"));

			return issues;
		},
		build: (id, p) => ({
			id,
			...p,
			name: p.name.trim(),
			password: p.password.trim(),
			username: p.username.trim(),
		}),
	});
	export const create = (p: Data): Aggregate => factory.create(p);
	export const rehydrate = (p: Data & { id: Id }): Aggregate => factory.fromPersistence(p);
}
