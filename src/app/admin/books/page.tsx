"use client";

import { useEffect, useState, useCallback } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { 
  BookOpen, 
  Plus, 
  Search, 
  Edit, 
  Eye, 
  Trash2,
  MoreHorizontal
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { booksData } from "@/lib/books-data";
import { hasPermission } from "@/lib/auth";

interface Book {
  id: string;
  title: string;
  author: string;
  description: string;
  price: number;
  stock: number;
  imagePath: string | null;
  category?: string;
}

type SortOption = "title" | "author" | "price" | "stock" | "created";

export default function ManageBooksPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [books, setBooks] = useState<Book[]>([]);
  const [filteredBooks, setFilteredBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [sortBy, setSortBy] = useState<SortOption>("title");
  const [stockFilter, setStockFilter] = useState<string>("all");

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/auth/signin");
      return;
    }

    if (session && !hasPermission(session.user.permissions, "read")) {
      router.push("/admin");
      return;
    }

    loadBooks();
  }, [session, status, router]);

  const filterAndSortBooks = useCallback(() => {
    let filtered = books.filter(book => {
      const matchesSearch = 
        book.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        book.author.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesCategory = selectedCategory === "all" || book.category === selectedCategory;
      
      const matchesStock = stockFilter === "all" ||
        (stockFilter === "in-stock" && book.stock > 0) ||
        (stockFilter === "low-stock" && book.stock <= 5 && book.stock > 0) ||
        (stockFilter === "out-of-stock" && book.stock === 0);
      
      return matchesSearch && matchesCategory && matchesStock;
    });

    // Sort books
    filtered.sort((a, b) => {
      switch (sortBy) {
        case "title":
          return a.title.localeCompare(b.title);
        case "author":
          return a.author.localeCompare(b.author);
        case "price":
          return a.price - b.price;
        case "stock":
          return b.stock - a.stock;
        default:
          return 0;
      }
    });

    setFilteredBooks(filtered);
  }, [books, searchQuery, selectedCategory, sortBy, stockFilter]);

  useEffect(() => {
    filterAndSortBooks();
  }, [filterAndSortBooks]);

  const loadBooks = async () => {
    try {
      // Try to fetch from API, fallback to dummy data
      const response = await fetch('/api/books');
      if (response.ok) {
        const apiBooks = await response.json();
        setBooks(apiBooks);
      } else {
        setBooks(booksData);
      }
    } catch (error) {
      console.error("Failed to load books from API, using dummy data:", error);
      setBooks(booksData);
    } finally {
      setLoading(false);
    }
  };

  const deleteBook = async (bookId: string) => {
    if (!hasPermission(session?.user.permissions || "", "write")) {
      alert("You don't have permission to delete books");
      return;
    }

    if (confirm("Are you sure you want to delete this book?")) {
      try {
        const response = await fetch(`/api/books/${bookId}`, {
          method: 'DELETE'
        });
        
        if (response.ok) {
          setBooks(books.filter(book => book.id !== bookId));
        } else {
          alert("Failed to delete book");
        }
      } catch (error) {
        console.error("Error deleting book:", error);
        alert("Failed to delete book");
      }
    }
  };

  const getStockStatus = (stock: number) => {
    if (stock === 0) return { label: "Out of Stock", variant: "destructive" };
    if (stock <= 5) return { label: `${stock} Left`, variant: "secondary" };
    return { label: `${stock} Available`, variant: "default" };
  };

  const categories = Array.from(new Set(books.map(book => book.category).filter(Boolean)));

  if (status === "loading" || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="text-8xl mb-4">📚</div>
          <h1 className="text-3xl font-bold text-foreground mb-2">Loading Books...</h1>
        </div>
      </div>
    );
  }

  if (!session) {
    return null;
  }

  const canEdit = hasPermission(session.user.permissions, "write");

  return (
    <div className="min-h-screen py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-4xl font-bold text-foreground flex items-center gap-3">
              <BookOpen className="h-10 w-10 text-primary" />
              Manage Books
            </h1>
            <p className="text-muted-foreground mt-2">
              {filteredBooks.length} of {books.length} books
            </p>
          </div>
          {canEdit && (
            <Button asChild className="flex items-center gap-2">
              <Link href="/admin/books/new">
                <Plus className="h-4 w-4" />
                Add New Book
              </Link>
            </Button>
          )}
        </div>

        {/* Filters and Search */}
        <div className="mb-8 space-y-4">
          {/* Search Bar */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
            <Input
              placeholder="Search books or authors..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>

          {/* Filter Controls */}
          <div className="flex flex-col sm:flex-row gap-4">
            <Select value={selectedCategory} onValueChange={setSelectedCategory}>
              <SelectTrigger className="w-full sm:w-[200px]">
                <SelectValue placeholder="All Categories" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                {categories.map(category => (
                  <SelectItem key={category} value={category!}>
                    {category}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={stockFilter} onValueChange={setStockFilter}>
              <SelectTrigger className="w-full sm:w-[200px]">
                <SelectValue placeholder="Stock Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Stock Levels</SelectItem>
                <SelectItem value="in-stock">In Stock</SelectItem>
                <SelectItem value="low-stock">Low Stock</SelectItem>
                <SelectItem value="out-of-stock">Out of Stock</SelectItem>
              </SelectContent>
            </Select>

            <Select value={sortBy} onValueChange={(value: SortOption) => setSortBy(value)}>
              <SelectTrigger className="w-full sm:w-[200px]">
                <SelectValue placeholder="Sort By" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="title">Title (A-Z)</SelectItem>
                <SelectItem value="author">Author (A-Z)</SelectItem>
                <SelectItem value="price">Price (Low to High)</SelectItem>
                <SelectItem value="stock">Stock (High to Low)</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Books Grid */}
        {filteredBooks.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredBooks.map((book) => {
              const stockStatus = getStockStatus(book.stock);
              
              return (
                <Card key={book.id} className="group overflow-hidden hover:shadow-lg transition-all duration-200 hover:-translate-y-1">
                  {/* Book Image */}
                  <div className="relative h-48 bg-muted flex items-center justify-center overflow-hidden">
                    {book.imagePath ? (
                      <Image
                        src={book.imagePath}
                        alt={book.title}
                        fill
                        className="object-cover group-hover:scale-105 transition-transform duration-200"
                      />
                    ) : (
                      <div className="text-6xl opacity-50 group-hover:scale-110 transition-transform duration-200">📚</div>
                    )}
                    
                    {/* Stock Badge */}
                    <div className="absolute top-2 right-2">
                      <Badge variant={stockStatus.variant as any} className="text-xs">
                        {stockStatus.label}
                      </Badge>
                    </div>

                    {/* Action Menu */}
                    <div className="absolute top-2 left-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="secondary" size="sm">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="start">
                          <DropdownMenuItem asChild>
                            <Link href={`/book/${book.id}`} className="flex items-center gap-2">
                              <Eye className="h-4 w-4" />
                              View Details
                            </Link>
                          </DropdownMenuItem>
                          {canEdit && (
                            <>
                              <DropdownMenuItem asChild>
                                <Link href={`/admin/books/${book.id}/edit`} className="flex items-center gap-2">
                                  <Edit className="h-4 w-4" />
                                  Edit Book
                                </Link>
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem 
                                onClick={() => deleteBook(book.id)}
                                className="text-red-600 flex items-center gap-2"
                              >
                                <Trash2 className="h-4 w-4" />
                                Delete Book
                              </DropdownMenuItem>
                            </>
                          )}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </div>

                  {/* Book Info */}
                  <CardHeader className="pb-2">
                    {book.category && (
                      <Badge variant="outline" className="w-fit text-xs mb-2">
                        {book.category}
                      </Badge>
                    )}
                    <CardTitle className="text-lg line-clamp-2 leading-tight">
                      {book.title}
                    </CardTitle>
                    <p className="text-sm text-muted-foreground font-medium">
                      by {book.author}
                    </p>
                  </CardHeader>

                  <CardContent className="space-y-4">
                    <p className="text-sm text-muted-foreground line-clamp-2">
                      {book.description}
                    </p>

                    <div className="flex items-center justify-between">
                      <span className="text-xl font-bold text-primary">
                        KES {(book.price || 0).toLocaleString()}
                      </span>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex gap-2">
                      {canEdit ? (
                        <>
                          <Button asChild className="flex-1" size="sm">
                            <Link href={`/admin/books/${book.id}/edit`}>
                              <Edit className="h-4 w-4 mr-1" />
                              Edit
                            </Link>
                          </Button>
                          <Button variant="outline" asChild size="sm">
                            <Link href={`/book/${book.id}`}>
                              <Eye className="h-4 w-4 mr-1" />
                              View
                            </Link>
                          </Button>
                        </>
                      ) : (
                        <Button variant="outline" asChild className="w-full" size="sm">
                          <Link href={`/book/${book.id}`}>
                            <Eye className="h-4 w-4 mr-1" />
                            View Details
                          </Link>
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">📚</div>
            <h3 className="text-xl font-semibold mb-2">No books found</h3>
            <p className="text-muted-foreground mb-4">
              Try adjusting your search or filter criteria
            </p>
            {canEdit && (
              <Button asChild>
                <Link href="/admin/books/new">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Your First Book
                </Link>
              </Button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}