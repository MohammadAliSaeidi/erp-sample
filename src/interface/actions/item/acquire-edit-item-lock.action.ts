"use server";

import { requireSsrAuth } from "@/modules/auth";
import { buildUsecaseRunner } from "@/src/application/core/usecase/runner/runner";
import { buildAcquireEditItemLockRequest } from "@/src/application/item/composition/item-lock-requests";
import {
	AcquireItemLockInputDTO,
	DEFAULT_ITEM_LOCK_TTL_MS,
	ItemLockAcquireResultDTO,
} from "@/src/application/item/dto/item-lock.dto";
import {
	ActionResult,
	actionSuccess,
	mapUsecaseErrorToActionResult,
} from "@/src/interface/actions/map-usecase-error-to-action-result";
import { buildStoreRequestContext } from "@/src/interface/http/build-store-request-context";

export async function acquireEditItemLockAction(
	input: AcquireItemLockInputDTO,
): Promise<ActionResult<ItemLockAcquireResultDTO>> {
	try {
		const authContext = await requireSsrAuth();
		const runner = buildUsecaseRunner();
		const result = await runner.runWithInput(
			buildAcquireEditItemLockRequest(
				{
					entityId: input.entityId,
					ttlMs: input.ttlMs ?? DEFAULT_ITEM_LOCK_TTL_MS,
				},
				buildStoreRequestContext(authContext),
			),
		);

		return actionSuccess(result);
	} catch (error) {
		return mapUsecaseErrorToActionResult(error);
	}
}
