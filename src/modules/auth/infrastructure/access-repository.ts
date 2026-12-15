import { prisma } from "@/lib/db";
import type { AccessActor } from "@/modules/auth/domain/authorization";

export async function findAccessActorByUserId(
  userId: string,
): Promise<AccessActor | null> {
  const user = await prisma.user.findFirst({
    where: { id: userId, isActive: true },
    select: {
      id: true,
      name: true,
      email: true,
      isActive: true,
      roles: {
        select: {
          role: {
            select: {
              name: true,
              permissions: {
                select: {
                  permission: { select: { key: true } },
                },
              },
            },
          },
        },
      },
    },
  });

  if (!user) {
    return null;
  }

  const permissions = new Set<string>();

  for (const userRole of user.roles) {
    for (const rolePermission of userRole.role.permissions) {
      permissions.add(rolePermission.permission.key);
    }
  }

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    isActive: user.isActive,
    roles: user.roles.map((userRole) => userRole.role.name),
    permissions: [...permissions],
  };
}
