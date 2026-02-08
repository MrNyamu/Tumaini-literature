import React from "react";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import Link from "next/link";

interface Book {
  id: string;
  title: string;
  author: string;
  description: string;
  price: number;
  stock: number;
  imagePath: string | null;
}

interface BookGridProps {
  books: Book[];
}

export function BookGrid({ books }: BookGridProps) {
  if (books.length === 0) {
    return <EmptyState />;
  }

  return (
    <div className="space-y-12">
      {/* Section Header */}
      <div className="text-center">
        <h2 className="text-4xl md:text-5xl font-bold mb-4 text-foreground">
          📚 Weekly Literary Selection
        </h2>
        <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
          Curated books for personal growth and healing, delivered to your doorstep every week
        </p>
      </div>

      {/* Books Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {books.map((book) => (
          <BookCard key={book.id} book={book} />
        ))}
      </div>
    </div>
  );
}

function BookCard({ book }: { book: Book }) {
  return (
    <div className="group">
      <Card className="h-full hover:shadow-lg transition-shadow duration-300">
        {/* Book Image */}
        <CardContent className="p-0">
          <div className="relative h-64 w-full overflow-hidden rounded-t-lg">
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
                  <div className="text-6xl mb-2 opacity-50">📚</div>
                  <p className="text-sm font-medium">No Image</p>
                </div>
              </div>
            )}
            
            {/* Stock Badge */}
            <div className="absolute top-3 right-3">
              <Badge
                variant={book.stock > 0 ? "default" : "destructive"}
                className="text-xs"
              >
                {book.stock > 0 ? `${book.stock} left` : "Sold out"}
              </Badge>
            </div>
          </div>
        </CardContent>

        <CardFooter className="flex flex-col items-start p-4 space-y-3">
          {/* Book Info */}
          <div className="w-full">
            <h3 className="text-lg font-bold text-foreground line-clamp-2">
              {book.title}
            </h3>
            <p className="text-sm text-muted-foreground mt-1">by {book.author}</p>
          </div>

          {/* Description */}
          <p className="text-sm text-muted-foreground line-clamp-2 leading-relaxed">
            {book.description}
          </p>

          {/* Price and Action */}
          <div className="flex justify-between items-center w-full pt-2">
            <div className="flex flex-col">
              <span className="text-2xl font-bold text-primary">
                KES {book.price}
              </span>
              <span className="text-xs text-muted-foreground">
                {book.price === 5 ? "Classic Foundation" : "Contemporary"}
              </span>
            </div>
            
            <Button
              asChild
              size="sm"
              disabled={book.stock === 0}
              className="font-semibold"
            >
              <Link href={`/book/${book.id}`}>
                🛒 {book.stock > 0 ? "Buy Now" : "Sold Out"}
              </Link>
            </Button>
          </div>
        </CardFooter>
      </Card>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="text-center py-20">
      <div className="space-y-6">
        {/* Empty State Icon */}
        <div className="relative mx-auto w-32 h-32">
          <div className="text-8xl opacity-30">📚</div>
          <div className="absolute top-2 right-2 text-3xl">✨</div>
        </div>

        <div className="space-y-3">
          <h3 className="text-2xl font-bold text-foreground">No Books Available Yet</h3>
          <p className="text-muted-foreground max-w-md mx-auto">
            Our weekly literary collection is being prepared. Check back soon for amazing books!
          </p>
        </div>

        <div>
          <Button
            asChild
            size="lg"
            className="font-semibold"
          >
            <Link href="/admin/books/new">
              📖 Add Your First Book
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}