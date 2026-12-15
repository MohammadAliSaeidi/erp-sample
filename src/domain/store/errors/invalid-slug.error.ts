import { DomainValidationCause } from "../../core/errors/validation.error";
import { MAX_SLUG_LENGTH } from "../value-objects/slug.vo";

export class InvalidSlugError extends DomainValidationCause {
	constructor(field: string, value: string) {
		super({
			code: "invalid_slug",
			field,
			path: [field],
			message: `Slug must be lowercase alphanumeric, optionally separated by single hyphens, and no more than ${MAX_SLUG_LENGTH} characters.`,
			meta: { value },
		});
	}
}
