import { prisma } from "@/lib/prisma";
import Link from "next/link";
import Image from "next/image";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const books = await prisma.book.findMany({
    orderBy: { createdAt: "desc" },
  });

  return (
    <div>
      <h1 className="text-3xl font-bold mb-8">Available Books</h1>

      {books.length === 0 ? (
        <div className="text-center py-16 text-gray-500">
          <p className="text-lg">No books available yet.</p>
          <Link
            href="/admin/books/new"
            className="mt-4 inline-block bg-primary-600 text-white px-6 py-2 rounded-lg hover:bg-primary-700"
          >
            Add Your First Book
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {books.map((book) => (
            <Link
              key={book.id}
              href={`/book/${book.id}`}
              className="bg-white rounded-lg shadow-sm border hover:shadow-md transition-shadow overflow-hidden"
            >
              <div className="relative h-64 bg-gray-100">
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
                      className="w-16 h-16"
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
              <div className="p-4">
                <h2 className="font-semibold text-lg">{book.title}</h2>
                <p className="text-gray-500 text-sm">{book.author}</p>
                <div className="flex justify-between items-center mt-3">
                  <span className="text-primary-700 font-bold">
                    KES {book.price.toLocaleString()}
                  </span>
                  <span
                    className={`text-sm ${book.stock > 0 ? "text-green-600" : "text-red-500"}`}
                  >
                    {book.stock > 0
                      ? `${book.stock} in stock`
                      : "Out of stock"}
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
