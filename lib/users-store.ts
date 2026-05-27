import bcrypt from "bcryptjs";
import { prisma } from "./prisma";
import type { User } from "@prisma/client";

type Role = "ADMIN" | "EMPLOYEE" | "VIEWER";

export type { User };

export type UserPublic = {
  id: string;
  login: string;
  lastName: string;
  firstName: string;
  middleName: string | null;
  position: string;
  phone: string | null;
  role: string;
  memoPrefix: string | null;
  memoCounter: number;
};

export function toPublicUser(user: User): UserPublic {
  return {
    id: user.id,
    login: user.login,
    lastName: user.lastName,
    firstName: user.firstName,
    middleName: user.middleName,
    position: user.position,
    phone: user.phone,
    role: user.role.toLowerCase(),
    memoPrefix: user.memoPrefix,
    memoCounter: user.memoCounter,
  };
}

export function getFullName(user: { lastName: string; firstName: string; middleName: string | null }): string {
  return `${user.lastName} ${user.firstName}${user.middleName ? " " + user.middleName : ""}`;
}

export function getShortFIO(user: { lastName: string; firstName: string; middleName: string | null }): string {
  const firstInitial = user.firstName.charAt(0);
  const middleInitial = user.middleName ? user.middleName.charAt(0) + "." : "";
  return `${user.lastName} ${firstInitial}.${middleInitial}`;
}

export async function getUsers() {
  const users = await prisma.user.findMany({
    orderBy: { createdAt: "desc" },
  });
  return users.map(toPublicUser);
}

export async function getUserByLogin(login: string) {
  return prisma.user.findUnique({ where: { login } });
}

export async function getUserById(id: string) {
  return prisma.user.findUnique({ where: { id } });
}

export async function createUser(data: {
  login: string;
  lastName: string;
  firstName: string;
  middleName?: string;
  position: string;
  phone?: string;
  password: string;
  role: "admin" | "employee" | "viewer";
}) {
  const existing = await prisma.user.findUnique({ where: { login: data.login } });
  if (existing) {
    throw new Error("Пользователь с таким логином уже существует");
  }

  const hash = await bcrypt.hash(data.password, 10);
  const roleMap: Record<string, Role> = {
    admin: "ADMIN",
    employee: "EMPLOYEE",
    viewer: "VIEWER",
  };

  const user = await prisma.user.create({
    data: {
      login: data.login,
      password: hash,
      lastName: data.lastName,
      firstName: data.firstName,
      middleName: data.middleName || null,
      position: data.position,
      phone: data.phone || null,
      role: roleMap[data.role] || "VIEWER",
    },
  });

  return toPublicUser(user);
}

export async function deleteUser(id: string): Promise<boolean> {
  try {
    const user = await prisma.user.findUnique({
      where: { id },
      include: { memos: { select: { id: true }, take: 1 } },
    });

    if (!user) return false;

    const adminCount = await prisma.user.count({ where: { role: "ADMIN" } });
    if (user.role === "ADMIN" && adminCount <= 1) return false;

    await prisma.user.delete({ where: { id } });
    return true;
  } catch {
    return false;
  }
}

export async function updateUserMemoSettings(
  id: string,
  data: { memoPrefix?: string; memoCounter?: number }
): Promise<UserPublic | null> {
  try {
    const user = await prisma.user.update({
      where: { id },
      data: {
        memoPrefix: data.memoPrefix ?? undefined,
        memoCounter: data.memoCounter ?? undefined,
      },
    });
    return toPublicUser(user);
  } catch {
    return null;
  }
}

export async function verifyPassword(login: string, password: string) {
  const user = await prisma.user.findUnique({ where: { login } });
  if (!user) return null;

  const valid = await bcrypt.compare(password, user.password);
  return valid ? user : null;
}
