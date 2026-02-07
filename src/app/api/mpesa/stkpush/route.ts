import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { initiateSTKPush } from "@/lib/mpesa";

export async function POST(request: NextRequest) {
  try {
    const { bookId, phoneNumber, quantity } = await request.json();

    if (!bookId || !phoneNumber) {
      return NextResponse.json(
        { error: "Book ID and phone number are required" },
        { status: 400 }
      );
    }

    const book = await prisma.book.findUnique({ where: { id: bookId } });
    if (!book) {
      return NextResponse.json({ error: "Book not found" }, { status: 404 });
    }

    const qty = Math.max(1, parseInt(quantity) || 1);
    if (book.stock < qty) {
      return NextResponse.json(
        { error: "Insufficient stock" },
        { status: 400 }
      );
    }

    const totalAmount = book.price * qty;

    // Create order
    const order = await prisma.order.create({
      data: {
        bookId,
        quantity: qty,
        totalAmount,
        phoneNumber,
        status: "processing",
      },
    });

    // Initiate STK Push
    const stkResponse = await initiateSTKPush(
      phoneNumber,
      totalAmount,
      order.id
    );

    // Update order with checkout request ID
    await prisma.order.update({
      where: { id: order.id },
      data: { checkoutRequestId: stkResponse.CheckoutRequestID },
    });

    return NextResponse.json({
      orderId: order.id,
      checkoutRequestId: stkResponse.CheckoutRequestID,
      message: stkResponse.CustomerMessage,
    });
  } catch (error) {
    console.error("STK Push error:", error);
    return NextResponse.json(
      { error: "Failed to initiate payment. Please check M-Pesa credentials." },
      { status: 500 }
    );
  }
}

// Poll order status
export async function GET(request: NextRequest) {
  const orderId = request.nextUrl.searchParams.get("orderId");
  if (!orderId) {
    return NextResponse.json(
      { error: "Order ID required" },
      { status: 400 }
    );
  }

  const order = await prisma.order.findUnique({
    where: { id: orderId },
  });

  if (!order) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }

  return NextResponse.json({
    status: order.status,
    mpesaReceiptNumber: order.mpesaReceiptNumber,
  });
}
