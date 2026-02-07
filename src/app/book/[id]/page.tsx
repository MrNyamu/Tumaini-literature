"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import QRCodeCanvas from "react-qrcode-logo";

interface Book {
  id: string;
  title: string;
  author: string;
  description: string;
  price: number;
  stock: number;
  imagePath: string | null;
}

export default function BookPage({ params }: { params: { id: string } }) {
  const [book, setBook] = useState<Book | null>(null);
  const [loading, setLoading] = useState(true);
  const [phone, setPhone] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [paymentStatus, setPaymentStatus] = useState<
    "idle" | "sending" | "sent" | "checking" | "completed" | "failed"
  >("idle");
  const [orderId, setOrderId] = useState<string | null>(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetch(`/api/books/${params.id}`)
      .then((r) => r.json())
      .then((data) => {
        setBook(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [params.id]);

  const bookUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}/book/${params.id}`
      : "";

  async function handlePayment(e: React.FormEvent) {
    e.preventDefault();
    if (!book || !phone) return;

    setPaymentStatus("sending");
    setMessage("");

    try {
      const res = await fetch("/api/mpesa/stkpush", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bookId: book.id,
          phoneNumber: phone,
          quantity,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setPaymentStatus("failed");
        setMessage(data.error || "Payment initiation failed");
        return;
      }

      setOrderId(data.orderId);
      setPaymentStatus("sent");
      setMessage("STK Push sent to your phone. Please enter your M-Pesa PIN.");

      // Poll for payment status
      const pollInterval = setInterval(async () => {
        try {
          const statusRes = await fetch(
            `/api/mpesa/stkpush?orderId=${data.orderId}`
          );
          const statusData = await statusRes.json();

          if (statusData.status === "completed") {
            setPaymentStatus("completed");
            setMessage(
              `Payment successful! Receipt: ${statusData.mpesaReceiptNumber}`
            );
            clearInterval(pollInterval);
          } else if (statusData.status === "failed") {
            setPaymentStatus("failed");
            setMessage("Payment failed or was cancelled. Please try again.");
            clearInterval(pollInterval);
          }
        } catch {
          // continue polling
        }
      }, 3000);

      // Stop polling after 2 minutes
      setTimeout(() => {
        clearInterval(pollInterval);
        if (paymentStatus === "sent") {
          setPaymentStatus("idle");
          setMessage("Payment timed out. Please try again.");
        }
      }, 120000);
    } catch {
      setPaymentStatus("failed");
      setMessage("Network error. Please try again.");
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center py-16">
        <div className="animate-spin h-8 w-8 border-4 border-primary-600 border-t-transparent rounded-full" />
      </div>
    );
  }

  if (!book) {
    return (
      <div className="text-center py-16">
        <h1 className="text-2xl font-bold text-gray-700">Book not found</h1>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="bg-white rounded-lg shadow-sm border overflow-hidden">
        <div className="md:flex">
          {/* Book Image */}
          <div className="md:w-1/3 relative h-80 md:h-auto bg-gray-100">
            {book.imagePath ? (
              <Image
                src={book.imagePath}
                alt={book.title}
                fill
                className="object-cover"
              />
            ) : (
              <div className="flex items-center justify-center h-full text-gray-400">
                <svg
                  className="w-20 h-20"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1}
                    d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
                  />
                </svg>
              </div>
            )}
          </div>

          {/* Book Details */}
          <div className="md:w-2/3 p-6">
            <h1 className="text-2xl font-bold">{book.title}</h1>
            <p className="text-gray-500 mt-1">by {book.author}</p>

            <p className="mt-4 text-gray-700 whitespace-pre-line">
              {book.description}
            </p>

            <div className="flex items-center gap-4 mt-6">
              <span className="text-2xl font-bold text-primary-700">
                KES {book.price.toLocaleString()}
              </span>
              <span
                className={`px-3 py-1 rounded-full text-sm ${
                  book.stock > 0
                    ? "bg-green-100 text-green-700"
                    : "bg-red-100 text-red-700"
                }`}
              >
                {book.stock > 0 ? `${book.stock} in stock` : "Out of stock"}
              </span>
            </div>

            {/* QR Code */}
            <div className="mt-6 p-4 bg-gray-50 rounded-lg inline-block">
              <p className="text-sm text-gray-500 mb-2">
                Share this book via QR code:
              </p>
              {bookUrl && (
                <QRCodeCanvas
                  value={bookUrl}
                  size={150}
                  bgColor="#ffffff"
                  fgColor="#1e3a8a"
                  qrStyle="dots"
                  eyeRadius={5}
                />
              )}
            </div>
          </div>
        </div>

        {/* Payment Section */}
        {book.stock > 0 && (
          <div className="border-t p-6">
            <h2 className="text-xl font-semibold mb-4">Buy with M-Pesa</h2>

            {paymentStatus === "completed" ? (
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <p className="text-green-700 font-medium">{message}</p>
              </div>
            ) : (
              <form onSubmit={handlePayment} className="max-w-md space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    M-Pesa Phone Number
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="0712345678"
                    className="w-full border rounded-lg px-4 py-2 focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Quantity
                  </label>
                  <input
                    type="number"
                    value={quantity}
                    onChange={(e) =>
                      setQuantity(
                        Math.min(
                          Math.max(1, parseInt(e.target.value) || 1),
                          book.stock
                        )
                      )
                    }
                    min={1}
                    max={book.stock}
                    className="w-full border rounded-lg px-4 py-2 focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  />
                </div>

                <div className="bg-gray-50 rounded-lg p-3">
                  <div className="flex justify-between">
                    <span>Total:</span>
                    <span className="font-bold">
                      KES {(book.price * quantity).toLocaleString()}
                    </span>
                  </div>
                </div>

                {message && (
                  <div
                    className={`p-3 rounded-lg text-sm ${
                      paymentStatus === "failed"
                        ? "bg-red-50 text-red-700"
                        : "bg-blue-50 text-blue-700"
                    }`}
                  >
                    {message}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={
                    paymentStatus === "sending" || paymentStatus === "sent"
                  }
                  className="w-full bg-green-600 text-white py-3 rounded-lg font-medium hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {paymentStatus === "sending"
                    ? "Sending..."
                    : paymentStatus === "sent"
                      ? "Waiting for payment..."
                      : `Pay KES ${(book.price * quantity).toLocaleString()} via M-Pesa`}
                </button>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
