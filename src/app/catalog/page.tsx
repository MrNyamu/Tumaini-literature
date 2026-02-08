"use client";

import { useState, useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { 
  Sheet, 
  SheetContent, 
  SheetDescription, 
  SheetHeader, 
  SheetTitle, 
  SheetTrigger 
} from "@/components/ui/sheet";
import { Slider } from "@/components/ui/slider";
import { Separator } from "@/components/ui/separator";
import { Search, Filter, SlidersHorizontal, Grid, List } from "lucide-react";
import { booksData } from "@/lib/books-data";

interface Book {
  id: string;
  title: string;
  author: string;
  description: string;
  price: number;
  stock: number;
  category: string;
  imagePath: string | null;
}

type SortOption = "title" | "author" | "price-low" | "price-high" | "stock";
type ViewMode = "grid" | "list";

export default function CatalogPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [priceRange, setPriceRange] = useState<number[]>([0, 50]);
  const [sortBy, setSortBy] = useState<SortOption>("title");
  const [viewMode, setViewMode] = useState<ViewMode>("grid");
  const [showFilters, setShowFilters] = useState(false);

  // Get unique categories and authors
  const categories = useMemo(() => 
    Array.from(new Set(booksData.map(book => book.category))), []
  );
  
  const authors = useMemo(() => 
    Array.from(new Set(booksData.map(book => book.author))).sort(), []
  );

  // Filter and sort books
  const filteredBooks = useMemo(() => {
    let filtered = booksData.filter(book => {
      const matchesSearch = 
        book.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        book.author.toLowerCase().includes(searchQuery.toLowerCase()) ||
        book.description.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesCategory = selectedCategory === "all" || book.category === selectedCategory;
      const matchesPrice = book.price >= priceRange[0] && book.price <= priceRange[1];
      
      return matchesSearch && matchesCategory && matchesPrice;
    });

    // Sort books
    filtered.sort((a, b) => {
      switch (sortBy) {
        case "title":
          return a.title.localeCompare(b.title);
        case "author":
          return a.author.localeCompare(b.author);
        case "price-low":
          return a.price - b.price;
        case "price-high":
          return b.price - a.price;
        case "stock":
          return b.stock - a.stock;
        default:
          return 0;
      }
    });

    return filtered;
  }, [searchQuery, selectedCategory, priceRange, sortBy]);

  const FilterContent = () => (
    <div className="space-y-6">
      {/* Category Filter */}
      <div className="space-y-3">
        <h4 className="font-semibold flex items-center gap-2">
          📚 Categories
        </h4>
        <Select value={selectedCategory} onValueChange={setSelectedCategory}>
          <SelectTrigger>
            <SelectValue placeholder="Select category" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Categories</SelectItem>
            {categories.map(category => (
              <SelectItem key={category} value={category}>
                {category}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Price Range Filter */}
      <div className="space-y-3">
        <h4 className="font-semibold flex items-center gap-2">
          💰 Price Range
        </h4>
        <div className="px-2">
          <Slider
            value={priceRange}
            onValueChange={setPriceRange}
            max={50}
            min={0}
            step={5}
            className="w-full"
          />
          <div className="flex justify-between text-sm text-muted-foreground mt-2">
            <span>KES {priceRange[0]}</span>
            <span>KES {priceRange[1]}</span>
          </div>
        </div>
      </div>

      {/* Sort Options */}
      <div className="space-y-3">
        <h4 className="font-semibold flex items-center gap-2">
          🔄 Sort By
        </h4>
        <Select value={sortBy} onValueChange={(value: SortOption) => setSortBy(value)}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="title">Title (A-Z)</SelectItem>
            <SelectItem value="author">Author (A-Z)</SelectItem>
            <SelectItem value="price-low">Price (Low to High)</SelectItem>
            <SelectItem value="price-high">Price (High to Low)</SelectItem>
            <SelectItem value="stock">Stock (High to Low)</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </div>
  );

  const BookCard = ({ book }: { book: Book }) => {
    if (viewMode === "list") {
      return (
        <Card className="hover:shadow-md transition-shadow">
          <CardContent className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              {/* Book Image */}
              <div className="relative h-32 md:h-40 bg-muted rounded-lg flex items-center justify-center">
                {book.imagePath ? (
                  <Image
                    src={book.imagePath}
                    alt={book.title}
                    fill
                    className="object-cover rounded-lg"
                  />
                ) : (
                  <div className="text-4xl opacity-50">📚</div>
                )}
              </div>

              {/* Book Info */}
              <div className="md:col-span-2 space-y-2">
                <h3 className="text-xl font-bold text-foreground">
                  {book.title}
                </h3>
                <p className="text-muted-foreground font-medium">
                  by {book.author}
                </p>
                <p className="text-sm text-muted-foreground line-clamp-3">
                  {book.description}
                </p>
                <Badge variant="secondary" className="w-fit">
                  {book.category}
                </Badge>
              </div>

              {/* Price and Action */}
              <div className="flex flex-col justify-between items-start md:items-end">
                <div className="text-right">
                  <div className="text-2xl font-bold text-primary mb-2">
                    KES {(book.price || 0).toLocaleString()}
                  </div>
                  <Badge variant={book.stock > 0 ? "default" : "destructive"}>
                    {book.stock > 0 ? `${book.stock} Available` : "Sold Out"}
                  </Badge>
                </div>
                <Button asChild className="mt-4">
                  <Link href={`/book/${book.id}`}>
                    View Details
                  </Link>
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      );
    }

    return (
      <Card className="overflow-hidden hover:shadow-md transition-shadow">
        <CardContent className="p-0">
          <div className="relative h-48 bg-muted flex items-center justify-center">
            {book.imagePath ? (
              <Image
                src={book.imagePath}
                alt={book.title}
                fill
                className="object-cover"
              />
            ) : (
              <div className="text-6xl opacity-50">📚</div>
            )}
            <div className="absolute top-3 right-3">
              <Badge variant={book.stock > 0 ? "default" : "destructive"}>
                {book.stock > 0 ? `${book.stock} Available` : "Sold Out"}
              </Badge>
            </div>
          </div>
          <div className="p-4 space-y-3">
            <Badge variant="secondary" className="text-xs">
              {book.category}
            </Badge>
            <h3 className="font-bold text-lg text-foreground line-clamp-2">
              {book.title}
            </h3>
            <p className="text-muted-foreground text-sm">
              by {book.author}
            </p>
            <p className="text-sm text-muted-foreground line-clamp-2">
              {book.description}
            </p>
            <div className="flex items-center justify-between">
              <span className="text-xl font-bold text-primary">
                KES {(book.price || 0).toLocaleString()}
              </span>
              <Button size="sm" asChild>
                <Link href={`/book/${book.id}`}>
                  View
                </Link>
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  };

  return (
    <div className="min-h-screen py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            📚 Book Catalog
          </h1>
          <p className="text-xl text-muted-foreground">
            Discover our complete collection of transformative literature
          </p>
        </div>

        {/* Search and Filters Bar */}
        <div className="mb-8 space-y-4">
          {/* Search Bar */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
            <Input
              placeholder="Search books, authors, or descriptions..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 text-lg"
            />
          </div>

          {/* Filters and View Controls */}
          <div className="flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center">
            <div className="flex gap-2">
              {/* Mobile Filter Button */}
              <Sheet open={showFilters} onOpenChange={setShowFilters}>
                <SheetTrigger asChild>
                  <Button variant="outline" className="lg:hidden">
                    <SlidersHorizontal className="h-4 w-4 mr-2" />
                    Filters
                  </Button>
                </SheetTrigger>
                <SheetContent side="left" className="w-80">
                  <SheetHeader>
                    <SheetTitle>Filters</SheetTitle>
                    <SheetDescription>
                      Refine your book search
                    </SheetDescription>
                  </SheetHeader>
                  <div className="mt-6">
                    <FilterContent />
                  </div>
                </SheetContent>
              </Sheet>

              {/* Quick Category Pills */}
              <div className="hidden lg:flex gap-2 flex-wrap">
                <Button
                  variant={selectedCategory === "all" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setSelectedCategory("all")}
                >
                  All
                </Button>
                {categories.map(category => (
                  <Button
                    key={category}
                    variant={selectedCategory === category ? "default" : "outline"}
                    size="sm"
                    onClick={() => setSelectedCategory(category)}
                  >
                    {category.split(' ')[0]}
                  </Button>
                ))}
              </div>
            </div>

            <div className="flex gap-2 items-center">
              {/* View Mode Toggle */}
              <div className="flex border rounded-md">
                <Button
                  variant={viewMode === "grid" ? "default" : "ghost"}
                  size="sm"
                  onClick={() => setViewMode("grid")}
                  className="rounded-r-none"
                >
                  <Grid className="h-4 w-4" />
                </Button>
                <Button
                  variant={viewMode === "list" ? "default" : "ghost"}
                  size="sm"
                  onClick={() => setViewMode("list")}
                  className="rounded-l-none"
                >
                  <List className="h-4 w-4" />
                </Button>
              </div>

              {/* Results Count */}
              <span className="text-sm text-muted-foreground whitespace-nowrap">
                {filteredBooks.length} books
              </span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Desktop Filters Sidebar */}
          <div className="hidden lg:block">
            <Card className="sticky top-8">
              <CardContent className="p-6">
                <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                  <Filter className="h-4 w-4" />
                  Filters
                </h3>
                <FilterContent />
              </CardContent>
            </Card>
          </div>

          {/* Books Grid/List */}
          <div className="lg:col-span-3">
            {filteredBooks.length > 0 ? (
              <div className={
                viewMode === "grid" 
                  ? "grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6"
                  : "space-y-4"
              }>
                {filteredBooks.map((book) => (
                  <BookCard key={book.id} book={book} />
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <div className="text-6xl mb-4">📚</div>
                <h3 className="text-xl font-semibold mb-2">No books found</h3>
                <p className="text-muted-foreground">
                  Try adjusting your search or filter criteria
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}