import { JSONBodyValidationError } from "@/modules/shared/errors/json-body-validation.error";
import { extractBodyFromRequest } from "@/src/interface/http/extract-body";
import { NextRequest } from "next/server";

export async function validateRequestJsonBody<T>(
	request: NextRequest,
): Promise<T> {
	try {
		return await extractBodyFromRequest<T>(request);
	} catch {
		throw new JSONBodyValidationError("Invalid JSON Body");
	}
}
