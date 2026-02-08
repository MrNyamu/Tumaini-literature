"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import QRCodeCanvas from "react-qrcode-logo";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { AnimatedLoader } from "@/components/AnimatedLoader";
import { ShoppingCartLoader } from "@/components/ShoppingCartLoader";
import { SuccessScreen } from "@/components/SuccessScreen";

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
  const [isOpen, setIsOpen] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [purchaseData, setPurchaseData] = useState<any>(null);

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
            // Store purchase data for success screen
            setPurchaseData({
              book,
              quantity,
              totalAmount: book.price * quantity,
              mpesaReceiptNumber: statusData.mpesaReceiptNumber,
              purchaseDate: new Date().toISOString(),
            });
            clearInterval(pollInterval);
            // Show success screen instead of modal
            setTimeout(() => setShowSuccess(true), 1000);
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
      <div className="min-h-screen flex items-center justify-center">
        <AnimatedLoader />
      </div>
    );
  }

  // Show success screen
  if (showSuccess && purchaseData) {
    return (
      <SuccessScreen
        book={purchaseData.book}
        quantity={purchaseData.quantity}
        totalAmount={purchaseData.totalAmount}
        mpesaReceiptNumber={purchaseData.mpesaReceiptNumber}
        purchaseDate={purchaseData.purchaseDate}
        onContinue={() => {
          setShowSuccess(false);
          setPaymentStatus("idle");
          setPhone("");
          setQuantity(1);
          setMessage("");
        }}
      />
    );
  }

  // Show shopping cart loader when processing payment
  if (paymentStatus === "sending" || paymentStatus === "sent") {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <ShoppingCartLoader />
      </div>
    );
  }

  if (!book) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="text-8xl mb-4">📚</div>
          <h1 className="text-3xl font-bold text-foreground mb-2">Book Not Found</h1>
          <p className="text-muted-foreground">The book you&apos;re looking for doesn&apos;t exist.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Book Image Section */}
          <div className="space-y-6">
            <Card className="overflow-hidden">
              <CardContent className="p-0">
                <div className="relative h-[600px] w-full">
                  {book.imagePath ? (
                    <Image
                      src={book.imagePath}
                      alt={book.title}
                      fill
                      className="object-cover"
                    />
                  ) : (
                    <div className="flex items-center justify-center h-full bg-muted text-muted-foreground">
                      <div className="text-center">
                        <div className="text-9xl mb-4">📚</div>
                        <p className="text-xl font-medium">No Preview Available</p>
                      </div>
                    </div>
                  )}
                  
                  {/* Stock Badge */}
                  <div className="absolute top-4 right-4">
                    <Badge
                      variant={book.stock > 0 ? "default" : "destructive"}
                      className="text-xs"
                    >
                      {book.stock > 0 ? `${book.stock} Available` : "Sold Out"}
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* QR Code Section */}
            <Card>
              <CardContent className="text-center p-6">
                <h3 className="text-lg font-semibold mb-4 text-primary">
                  📱 Share This Book
                </h3>
                <div className="flex justify-center items-center">
                  {bookUrl && (
                    <div className="p-4 bg-white rounded-lg shadow-sm">
                      <QRCodeCanvas
                        value={bookUrl}
                        size={160}
                        bgColor="#FFFFFF"
                        fgColor="#000000"
                        qrStyle="squares"
                        eyeRadius={4}
                        logoWidth={0}
                        logoHeight={0}
                      />
                    </div>
                  )}
                </div>
                <p className="text-sm text-muted-foreground mt-3">
                  Scan to view on mobile
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Book Details Section */}
          <div className="space-y-8">
            {/* Book Info */}
            <div className="space-y-4">
              <h1 className="text-4xl md:text-5xl font-bold text-foreground">
                {book.title}
              </h1>
              
              <p className="text-xl text-muted-foreground flex items-center gap-2">
                <span className="text-2xl">✍️</span>
                by {book.author}
              </p>

              <div className="flex items-center gap-3">
                <span className="text-4xl font-bold text-primary">
                  KES {(book.price || 0).toLocaleString()}
                </span>
                <Badge variant="secondary">
                  💰 Best Price
                </Badge>
              </div>
            </div>

            <Separator />

            {/* Description */}
            <div className="space-y-4">
              <h3 className="text-xl font-semibold flex items-center gap-2">
                <span>📖</span> Description
              </h3>
              <p className="text-muted-foreground leading-relaxed whitespace-pre-line">
                {book.description}
              </p>
            </div>

            <Separator />

            {/* Payment Section */}
            {book.stock > 0 && (
              <div>
                <Card>
                  <CardContent className="p-6">
                    <h3 className="text-2xl font-bold mb-6 flex items-center gap-2">
                      <span>💳</span> Buy with M-Pesa
                    </h3>

                    {paymentStatus === "completed" ? (
                      <div className="bg-green-50 border border-green-200 rounded-lg p-4 text-center">
                        <div className="text-6xl mb-3">🎉</div>
                        <p className="text-green-700 font-medium text-lg">{message}</p>
                      </div>
                    ) : (
                      <form onSubmit={handlePayment} className="space-y-6">
                        <div className="space-y-2">
                          <label className="text-sm font-medium">📱 M-Pesa Phone Number</label>
                          <Input
                            type="tel"
                            placeholder="0712345678"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            required
                            className="text-lg"
                          />
                        </div>

                        <div className="space-y-2">
                          <label className="text-sm font-medium">🔢 Quantity</label>
                          <Input
                            type="number"
                            value={quantity.toString()}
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
                          />
                        </div>

                        <Card className="bg-primary/5 border border-primary/20">
                          <CardContent className="p-4">
                            <div className="flex justify-between items-center">
                              <span className="text-lg font-medium">Total Amount:</span>
                              <span className="text-2xl font-bold text-primary">
                                KES {((book.price || 0) * quantity).toLocaleString()}
                              </span>
                            </div>
                          </CardContent>
                        </Card>

                        {message && (
                          <div
                            className={`p-4 rounded-lg text-center ${
                              paymentStatus === "failed"
                                ? "bg-red-50 text-red-700 border border-red-200"
                                : "bg-blue-50 text-blue-700 border border-blue-200"
                            }`}
                          >
                            {message}
                          </div>
                        )}

                        <Button
                          type="submit"
                          size="lg"
                          className="w-full text-lg font-semibold"
                          disabled={["sending", "sent"].includes(paymentStatus)}
                        >
                          🚀 Pay KES {((book.price || 0) * quantity).toLocaleString()}
                        </Button>
                      </form>
                    )}
                  </CardContent>
                </Card>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Success Modal */}
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="text-center">
              <div className="text-6xl mx-auto">🎉</div>
            </DialogTitle>
          </DialogHeader>
          <div className="text-center pb-6">
            <h3 className="text-2xl font-bold text-green-600 mb-2">
              Payment Successful!
            </h3>
            <p className="text-muted-foreground mb-4">
              Your purchase has been completed successfully.
            </p>
            <Button
              onClick={() => setIsOpen(false)}
            >
              ✨ Continue Reading
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
