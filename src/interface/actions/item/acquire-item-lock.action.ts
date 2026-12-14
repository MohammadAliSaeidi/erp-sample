"use server";

import { requireSsrAuth } from "@/modules/auth";
import { buildUsecaseRunner } from "@/src/application/core/usecase/runner/runner";
import { buildAcquireEditItemLockRequest } from "@/src/application/item/composition/item-lock-requests";
import type { LockResult } from "@/src/application/shared/lock-service/lock-service.types";
import {
	ActionResult,
	actionSuccess,
	mapUsecaseErrorToActionResult,
} from "@/src/interface/actions/map-usecase-error-to-action-result";
import { buildStoreRequestContext } from "@/src/interface/http/build-store-request-context";

export type AcquireItemLockInput = {
	entityId: string;
	ttlMs: number;
};

export async function acquireItemLockAction(
	rawInput: AcquireItemLockInput,
): Promise<ActionResult<LockResult>> {
	try {
		const authContext = await requireSsrAuth();
		const runner = buildUsecaseRunner();
		const result = await runner.runWithInput(
			buildAcquireEditItemLockRequest(
				rawInput,
				buildStoreRequestContext(authContext),
			),
		);

		return actionSuccess(result);
	} catch (error) {
		return mapUsecaseErrorToActionResult(error);
	}
}
