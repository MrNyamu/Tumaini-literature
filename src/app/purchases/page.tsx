"use client";

import React, { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import Image from "next/image";
import Link from "next/link";

// Mock data for purchases - replace with actual API call
const mockPurchases = [
  {
    id: "1",
    bookTitle: "The Great Gatsby",
    author: "F. Scott Fitzgerald",
    price: 1500,
    quantity: 1,
    totalAmount: 1500,
    purchaseDate: "2024-02-01T10:30:00Z",
    mpesaReceiptNumber: "ABC123DEF456",
    status: "completed",
    imagePath: null,
  },
  {
    id: "2", 
    bookTitle: "To Kill a Mockingbird",
    author: "Harper Lee",
    price: 1200,
    quantity: 2,
    totalAmount: 2400,
    purchaseDate: "2024-01-28T15:45:00Z",
    mpesaReceiptNumber: "XYZ789GHI012",
    status: "completed",
    imagePath: null,
  },
  {
    id: "3",
    bookTitle: "1984",
    author: "George Orwell", 
    price: 1800,
    quantity: 1,
    totalAmount: 1800,
    purchaseDate: "2024-01-25T09:15:00Z",
    mpesaReceiptNumber: "PQR345STU678",
    status: "completed",
    imagePath: null,
  }
];

interface Purchase {
  id: string;
  bookTitle: string;
  author: string;
  price: number;
  quantity: number;
  totalAmount: number;
  purchaseDate: string;
  mpesaReceiptNumber: string;
  status: string;
  imagePath: string | null;
}

export default function PurchasesPage() {
  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    // Simulate API call
    setTimeout(() => {
      setPurchases(mockPurchases);
      setLoading(false);
    }, 1000);
  }, []);

  const filteredPurchases = purchases.filter(purchase =>
    purchase.bookTitle.toLowerCase().includes(searchTerm.toLowerCase()) ||
    purchase.author.toLowerCase().includes(searchTerm.toLowerCase()) ||
    purchase.mpesaReceiptNumber.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="text-8xl mb-4">🛒</div>
          <h3 className="text-xl font-semibold text-primary">
            Loading your purchases...
          </h3>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-6xl font-bold mb-4 text-foreground">
            My Purchases 📚
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto mb-8">
            Track your book purchases and download history
          </p>

          {/* Search Bar */}
          <div className="max-w-md mx-auto">
            <Input
              placeholder="🔍 Search purchases..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="mb-8"
            />
          </div>
        </div>

        {/* Purchase Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <StatsCard
            icon="📈"
            title="Total Books"
            value={purchases.length.toString()}
            subtitle="Books purchased"
            color="primary"
          />
          <StatsCard
            icon="💰"
            title="Total Spent"
            value={`KES ${purchases.reduce((sum, p) => sum + p.totalAmount, 0).toLocaleString()}`}
            subtitle="Total amount"
            color="secondary"
          />
          <StatsCard
            icon="📅"
            title="Last Purchase"
            value={purchases.length > 0 ? new Date(purchases[0].purchaseDate).toLocaleDateString() : "N/A"}
            subtitle="Most recent"
            color="success"
          />
        </div>

        {/* Purchases List */}
        {filteredPurchases.length === 0 ? (
          <EmptyState searchTerm={searchTerm} />
        ) : (
          <div className="space-y-6">
            {filteredPurchases.map((purchase) => (
              <PurchaseCard key={purchase.id} purchase={purchase} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function StatsCard({ icon, title, value, subtitle, color }: {
  icon: string;
  title: string;
  value: string;
  subtitle: string;
  color: "primary" | "secondary" | "success";
}) {
  return (
    <div>
      <Card className="hover:shadow-lg transition-shadow duration-300">
        <CardContent className="text-center p-6">
          <div className="text-4xl mb-3">{icon}</div>
          <h3 className="text-lg font-semibold text-foreground mb-1">{title}</h3>
          <p className="text-2xl font-bold text-primary mb-1">{value}</p>
          <p className="text-sm text-muted-foreground">{subtitle}</p>
        </CardContent>
      </Card>
    </div>
  );
}

function PurchaseCard({ purchase }: { purchase: Purchase }) {
  return (
    <div className="group">
      <Card className="hover:shadow-lg transition-shadow duration-300">
        <CardContent className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
            {/* Book Image */}
            <div className="md:col-span-2">
              <div className="relative w-20 h-28 mx-auto rounded-lg overflow-hidden bg-muted flex items-center justify-center">
                {purchase.imagePath ? (
                  <Image
                    src={purchase.imagePath}
                    alt={purchase.bookTitle}
                    fill
                    className="object-cover"
                  />
                ) : (
                  <div className="text-3xl">📚</div>
                )}
              </div>
            </div>

            {/* Book Details */}
            <div className="md:col-span-4 space-y-2">
              <h3 className="text-xl font-bold text-foreground">
                {purchase.bookTitle}
              </h3>
              <p className="text-muted-foreground">by {purchase.author}</p>
              <div className="flex items-center gap-2">
                <Badge variant="default" className="text-xs">
                  ✅ {purchase.status}
                </Badge>
                <Badge variant="secondary" className="text-xs">
                  📦 Qty: {purchase.quantity}
                </Badge>
              </div>
            </div>

            {/* Purchase Info */}
            <div className="md:col-span-3 space-y-2">
              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground">📅 Date:</span>
                <span className="text-sm font-medium">
                  {new Date(purchase.purchaseDate).toLocaleDateString()}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground">🧾 Receipt:</span>
                <span className="text-sm font-mono bg-muted px-2 py-1 rounded text-xs">
                  {purchase.mpesaReceiptNumber}
                </span>
              </div>
            </div>

            {/* Price & Actions */}
            <div className="md:col-span-3 text-center md:text-right space-y-3">
              <div>
                <p className="text-2xl font-bold text-primary">
                  KES {purchase.totalAmount.toLocaleString()}
                </p>
                <p className="text-sm text-muted-foreground">
                  @ KES {purchase.price.toLocaleString()} each
                </p>
              </div>
              
              <div className="flex flex-col sm:flex-row gap-2 justify-end">
                <Button
                  size="sm"
                  variant="outline"
                >
                  📄 Receipt
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                >
                  📥 Download
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function EmptyState({ searchTerm }: { searchTerm: string }) {
  return (
    <div className="text-center py-20">
      <div className="space-y-6">
        <div className="text-8xl opacity-30">
          {searchTerm ? "🔍" : "🛒"}
        </div>

        <div className="space-y-3">
          <h3 className="text-2xl font-bold text-foreground">
            {searchTerm ? "No purchases found" : "No purchases yet"}
          </h3>
          <p className="text-muted-foreground max-w-md mx-auto">
            {searchTerm 
              ? `No purchases match "${searchTerm}". Try a different search term.`
              : "You haven't purchased any books yet. Start building your digital library!"
            }
          </p>
        </div>

        {!searchTerm && (
          <div>
            <Button asChild size="lg" className="font-semibold">
              <Link href="/">
                🚀 Explore Books
              </Link>
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}