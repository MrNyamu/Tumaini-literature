import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { BookGrid } from "@/components/BookGrid";
import { HeroSection } from "@/components/HeroSection";
import { HowItWorks } from "@/components/HowItWorks";
import { Button } from "@/components/ui/button";
import { booksData } from "@/lib/books-data";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  // Use dummy data if no books in database, otherwise use database books
  let allBooks;
  try {
    const dbBooks = await prisma.book.findMany({
      orderBy: { createdAt: "desc" },
    });
    allBooks = dbBooks.length > 0 ? dbBooks : booksData;
  } catch (error) {
    // Fallback to dummy data if database fails
    allBooks = booksData;
  }

  // Get the most recent 6 books for homepage display
  const recentBooks = allBooks.slice(0, 6);

  return (
    <div className="min-h-screen">
      <HeroSection />
      <HowItWorks />
      
      {/* Weekly Literary Selection */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">        
        <BookGrid books={recentBooks} />
        {/* View More Section */}
        <div className="text-center mt-12">
          <div className="space-y-4">
            <p className="text-muted-foreground">
              Explore our complete collection with advanced search and filters
            </p>
            <Button size="lg" asChild className="text-lg px-8 py-3">
              <Link href="/catalog">
                📖 View Complete Catalog
              </Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
