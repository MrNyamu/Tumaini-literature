import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

interface SuccessScreenProps {
  book: {
    title: string;
    author: string;
    price: number;
  };
  quantity: number;
  totalAmount: number;
  mpesaReceiptNumber: string;
  purchaseDate: string;
  onContinue: () => void;
}

export function SuccessScreen({
  book,
  quantity,
  totalAmount,
  mpesaReceiptNumber,
  purchaseDate,
  onContinue,
}: SuccessScreenProps) {
  return (
    <div className="fixed inset-0 bg-background/95 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="max-w-2xl w-full">
        <Card className="shadow-2xl">
          <CardContent className="p-8">
            {/* Celebration Header */}
            <div className="text-center mb-8">
              <div className="flex justify-center space-x-4 mb-6">
                <span className="text-6xl">🎉</span>
                <span className="text-7xl">✨</span>
                <span className="text-6xl">🎊</span>
                <span className="text-5xl">🌟</span>
                <span className="text-6xl">🎈</span>
              </div>

              <h1 className="text-4xl md:text-5xl font-bold mb-4 text-foreground">
                Order Confirmed!
              </h1>

              <p className="text-xl text-green-600 font-semibold mb-2">
                Your weekly book order is confirmed! 📚
              </p>

              <p className="text-muted-foreground">
                Thank you for choosing Tumaini Literature
              </p>
            </div>

            <Separator className="mb-6" />

            {/* Receipt Details */}
            <div className="space-y-6">
              {/* Book Details */}
              <div className="bg-muted/50 rounded-xl p-6">
                <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                  <span className="text-2xl">📖</span>
                  Book Details
                </h3>
                
                <div className="space-y-3">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="font-semibold text-lg text-foreground">
                        {book.title}
                      </p>
                      <p className="text-muted-foreground">by {book.author}</p>
                    </div>
                    <Badge variant="secondary" className="bg-green-500/20 text-green-700 border-green-300">
                      ✅ Ordered
                    </Badge>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-muted-foreground">Quantity</p>
                      <p className="font-semibold">{quantity} book{quantity > 1 ? 's' : ''}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Unit Price</p>
                      <p className="font-semibold">KES {book.price.toLocaleString()}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Payment Details */}
              <div className="bg-primary/10 rounded-xl p-6 border border-primary/30">
                <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                  <span className="text-2xl">💳</span>
                  Payment Information
                </h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Total Amount</p>
                    <p className="text-2xl font-bold text-primary">
                      KES {totalAmount.toLocaleString()}
                    </p>
                  </div>
                  
                  <div>
                    <p className="text-sm text-muted-foreground">Payment Method</p>
                    <div className="flex items-center gap-2">
                      <span className="text-xl">📱</span>
                      <span className="font-semibold">M-Pesa</span>
                      <Badge variant="secondary" className="bg-green-500/20 text-green-700 border-green-300 text-xs">
                        Verified
                      </Badge>
                    </div>
                  </div>
                  
                  <div>
                    <p className="text-sm text-muted-foreground">Receipt Number</p>
                    <p className="font-mono bg-muted px-3 py-1 rounded text-sm">
                      {mpesaReceiptNumber}
                    </p>
                  </div>
                  
                  <div>
                    <p className="text-sm text-muted-foreground">Order Date</p>
                    <p className="font-semibold">
                      {new Date(purchaseDate).toLocaleString()}
                    </p>
                  </div>
                </div>
              </div>

              {/* Delivery Section */}
              <div className="bg-secondary/10 rounded-xl p-6 border border-secondary/30">
                <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                  <span className="text-2xl">🚚</span>
                  Delivery Information
                </h3>
                
                <p className="text-muted-foreground mb-4">
                  Your book order has been added to this week&apos;s delivery collection. Expect delivery this weekend!
                </p>
                
                <div className="flex flex-wrap gap-3">
                  <Button variant="secondary" className="font-semibold">
                    📧 Email Receipt
                  </Button>
                  
                  <Button variant="outline" className="font-semibold">
                    📚 View My Orders
                  </Button>
                  
                  <Button variant="outline" className="font-semibold">
                    📍 Track Delivery
                  </Button>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 pt-6">
              <Button
                size="lg"
                className="flex-1 font-semibold"
                onClick={onContinue}
              >
                ✨ Continue Shopping
              </Button>
              
              <Button
                variant="outline"
                size="lg"
                className="flex-1 font-semibold"
              >
                🛒 Order More Books
              </Button>
            </div>

            {/* Footer Message */}
            <div className="text-center mt-6 pt-4 border-t border-border">
              <p className="text-sm text-muted-foreground">
                🌟 Thank you for supporting Tumaini Literature! 
                <span className="block mt-1">We&apos;ll deliver this weekend! 📚✨</span>
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Thank You */}
        <div className="absolute -top-20 left-1/2 transform -translate-x-1/2">
          <div className="bg-gradient-to-r from-primary to-secondary text-white px-6 py-2 rounded-full text-sm font-semibold shadow-lg">
            🙏 Thank You! 🙏
          </div>
        </div>
      </div>
    </div>
  );
}