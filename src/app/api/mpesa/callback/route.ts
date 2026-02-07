import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

interface MpesaCallbackItem {
  Name: string;
  Value: string | number;
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { Body } = body;

    if (!Body?.stkCallback) {
      return NextResponse.json({ ResultCode: 0, ResultDesc: "Accepted" });
    }

    const { ResultCode, CheckoutRequestID, CallbackMetadata } =
      Body.stkCallback;

    // Find the order by checkout request ID
    const order = await prisma.order.findFirst({
      where: { checkoutRequestId: CheckoutRequestID },
    });

    if (!order) {
      console.error("Order not found for CheckoutRequestID:", CheckoutRequestID);
      return NextResponse.json({ ResultCode: 0, ResultDesc: "Accepted" });
    }

    if (ResultCode === 0) {
      // Payment successful
      const items: MpesaCallbackItem[] = CallbackMetadata?.Item || [];
      const receiptNumber = items.find(
        (item: MpesaCallbackItem) => item.Name === "MpesaReceiptNumber"
      )?.Value as string;

      await prisma.order.update({
        where: { id: order.id },
        data: {
          status: "completed",
          mpesaReceiptNumber: receiptNumber || null,
        },
      });

      // Reduce stock
      await prisma.book.update({
        where: { id: order.bookId },
        data: { stock: { decrement: order.quantity } },
      });
    } else {
      // Payment failed
      await prisma.order.update({
        where: { id: order.id },
        data: { status: "failed" },
      });
    }

    return NextResponse.json({ ResultCode: 0, ResultDesc: "Accepted" });
  } catch (error) {
    console.error("M-Pesa callback error:", error);
    return NextResponse.json({ ResultCode: 0, ResultDesc: "Accepted" });
  }
}
