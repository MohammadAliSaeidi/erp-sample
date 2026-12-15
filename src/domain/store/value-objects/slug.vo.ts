import { DomainRequiredFieldError } from "../../core/errors/validation.error";
import { createValueObjectFactory, ValueObject } from "../../core/value-object";
import { InvalidSlugError } from "../errors/invalid-slug.error";

export const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
export const MAX_SLUG_LENGTH = 64;

type VO_TAG = "Slug";

export namespace Slug {
	export type Data = Readonly<{
		value: string;
	}>;

	export type Value = ValueObject<Data, VO_TAG>;

	export const factory = createValueObjectFactory<Data, Value, VO_TAG>({
		tag: "Slug",
		validate: (data) => {
			if (!data.value?.trim()) {
				return [new DomainRequiredFieldError("value")];
			}
			const normalized = data.value.trim().toLowerCase();
			if (normalized.length > MAX_SLUG_LENGTH || !SLUG_REGEX.test(normalized)) {
				return [new InvalidSlugError("value", data.value)];
			}
			return [];
		},
		build: (data) => ({
			value: data.value.trim().toLowerCase(),
		}),
	});
}

export type Slug = Slug.Value;
