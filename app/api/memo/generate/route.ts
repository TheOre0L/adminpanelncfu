import { NextRequest, NextResponse } from "next/server";
import { verifyToken } from "@/lib/jwt";
import { generateMemoDocx, MemoData } from "@/lib/memo-generator";
import { generateMemoText } from "@/lib/ai-formatter";
import { prisma } from "@/lib/prisma";

function getTokenFromRequest(request: NextRequest): string | null {
  return (
    request.cookies.get("token")?.value ||
    request.headers.get("authorization")?.replace("Bearer ", "") ||
    null
  );
}

export async function POST(request: NextRequest) {
  const token = getTokenFromRequest(request);
  if (!token) {
    return NextResponse.json({ error: "Не авторизован" }, { status: 401 });
  }

  const payload = verifyToken(token);
  if (!payload) {
    return NextResponse.json({ error: "Токен недействителен" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const {
      recipientPosition,
      recipientFIO,
      recipientName,
      senderLastName,
      senderFirstName,
      senderMiddleName,
      senderPosition,
      phone,
      requestText,
      useAI,
    } = body;

    if (!recipientPosition || !recipientFIO || !recipientName || !senderLastName || !senderFirstName || !senderPosition || !requestText) {
      return NextResponse.json(
        { error: "Заполните все обязательные поля" },
        { status: 400 }
      );
    }

    // Get user with memo prefix and counter for auto-numbering
    const user = await prisma.user.findUnique({
      where: { id: payload.id },
      select: { memoPrefix: true, memoCounter: true },
    });

    // Generate memo number (prefix-counter)
    const memoPrefix = user?.memoPrefix || "";
    const memoCounter = user?.memoCounter || 1;
    const memoNumber = memoPrefix ? `${memoPrefix}-${memoCounter}` : String(memoCounter);

    // Increment counter atomically
    await prisma.user.update({
      where: { id: payload.id },
      data: { memoCounter: { increment: 1 } },
    });

    // Generate FIO
    const firstInitial = senderFirstName.charAt(0);
    const middleInitial = senderMiddleName ? senderMiddleName.charAt(0) + "." : "";
    const shortFIO = `${senderLastName} ${firstInitial}.${middleInitial}`;
    const fullFIO = `${senderLastName} ${senderFirstName}${senderMiddleName ? " " + senderMiddleName : ""}`;

    // Format text with AI if requested
    let memoBody = requestText;
    if (useAI) {
      memoBody = await generateMemoText(requestText);
    }

    // Save to database with memo number
    await prisma.memo.create({
      data: {
        memoNumber,
        recipientPosition,
        recipientFIO,
        recipientName,
        senderLastName,
        senderFirstName,
        senderMiddleName: senderMiddleName || null,
        senderPosition,
        phone: phone || null,
        requestText,
        generatedText: memoBody,
        usedAI: !!useAI,
        authorId: payload.id,
      },
    });

    const memoData: MemoData = {
      memoNumber,
      recipientPosition,
      recipientFIO,
      recipientName,
      senderFIO: { short: shortFIO, full: fullFIO },
      senderPosition,
      body: memoBody,
      phone: phone || undefined,
    };

    const docxBuffer = await generateMemoDocx(memoData);

    return new NextResponse(docxBuffer, {
      status: 200,
      headers: {
        "Content-Type": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        "Content-Disposition": `attachment; filename="memo_${memoNumber.replace(/\//g, '-')}.docx"`,
      },
    });
  } catch (error) {
    console.error("Memo generation error:", error);
    return NextResponse.json(
      { error: "Ошибка при генерации документа" },
      { status: 500 }
    );
  }
}
