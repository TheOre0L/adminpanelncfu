import { NextRequest, NextResponse } from "next/server";
import { verifyToken } from "@/lib/jwt";
import { prisma } from "@/lib/prisma";

function getTokenFromRequest(request: NextRequest): string | null {
  return (
    request.cookies.get("token")?.value ||
    request.headers.get("authorization")?.replace("Bearer ", "") ||
    null
  );
}

export async function GET(request: NextRequest) {
  const token = getTokenFromRequest(request);
  if (!token) {
    return NextResponse.json({ error: "Не авторизован" }, { status: 401 });
  }

  const payload = verifyToken(token);
  if (!payload) {
    return NextResponse.json({ error: "Токен недействителен" }, { status: 401 });
  }

  const memos = await prisma.memo.findMany({
    where: payload.role === "admin" ? {} : { authorId: payload.id },
    orderBy: { createdAt: "desc" },
    include: {
      author: {
        select: { 
          id: true,
          lastName: true, 
          firstName: true, 
          middleName: true,
          position: true,
        },
      },
    },
    take: 100,
  });

  return NextResponse.json({ memos });
}
