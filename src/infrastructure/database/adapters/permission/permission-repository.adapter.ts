import { Permission } from "@/modules/auth/domain/types/permission.type";
import { IPermissionRepositoryPort } from "@/src/domain/permission/permission-repository.port";
import { PrismaClient } from "@/src/infrastructure/database/orm/prisma/generated/client";

export interface IPermissionRepositoryAdapterBuilder {
	(prismaDB: PrismaClient): IPermissionRepositoryPort;
}

export const buildPermissionRepositoryAdapter: IPermissionRepositoryAdapterBuilder =
	(prisma: PrismaClient): IPermissionRepositoryPort => ({
		getByRoleId: async (roleId: string) => {
			const permissionsOfTheRole =
				await prisma.rolePermission.findMany({
					where: {
						roleId: roleId,
					},
					select: {
						permission: {
							select: {
								key: true,
							},
						},
					},
				});

			return permissionsOfTheRole.map(
				(permission): Permission =>
					permission.permission.key as Permission,
			);
		},
	});
