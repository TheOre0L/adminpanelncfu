import { NextRequest, NextResponse } from "next/server";
import { verifyPassword, toPublicUser } from "@/lib/users-store";
import { signToken } from "@/lib/jwt";

export async function POST(request: NextRequest) {
  try {
    const { login, password } = await request.json();

    if (!login || !password) {
      return NextResponse.json(
        { error: "Логин и пароль обязательны" },
        { status: 400 }
      );
    }

    const user = await verifyPassword(login, password);
    if (!user) {
      return NextResponse.json(
        { error: "Неверный логин или пароль" },
        { status: 401 }
      );
    }

    const role = user.role.toLowerCase() as "admin" | "employee" | "viewer";

    const token = signToken({
      id: user.id,
      login: user.login,
      lastName: user.lastName,
      firstName: user.firstName,
      middleName: user.middleName,
      position: user.position,
      phone: user.phone,
      role,
    });

    const response = NextResponse.json({
      user: toPublicUser(user),
      token,
    });

    response.cookies.set("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24,
      path: "/",
    });

    return response;
  } catch (error) {
    console.error("Login error:", error);
    return NextResponse.json(
      { error: "Ошибка сервера" },
      { status: 500 }
    );
  }
}
