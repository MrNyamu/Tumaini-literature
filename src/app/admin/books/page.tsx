import { prisma } from "@/lib/prisma";
import Link from "next/link";
import Image from "next/image";
import { DeleteBookButton } from "@/components/DeleteBookButton";

export const dynamic = "force-dynamic";

export default async function AdminBooksPage() {
  const books = await prisma.book.findMany({
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { orders: true } } },
  });

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">Manage Books</h1>
        <Link
          href="/admin/books/new"
          className="bg-primary-600 text-white px-6 py-2 rounded-lg hover:bg-primary-700"
        >
          + Add Book
        </Link>
      </div>

      {books.length === 0 ? (
        <p className="text-gray-500 text-center py-16">
          No books yet. Add your first book.
        </p>
      ) : (
        <div className="bg-white rounded-lg shadow-sm border overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="text-left px-6 py-3 text-sm font-medium text-gray-500">
                  Book
                </th>
                <th className="text-left px-6 py-3 text-sm font-medium text-gray-500">
                  Price
                </th>
                <th className="text-left px-6 py-3 text-sm font-medium text-gray-500">
                  Stock
                </th>
                <th className="text-left px-6 py-3 text-sm font-medium text-gray-500">
                  Orders
                </th>
                <th className="text-right px-6 py-3 text-sm font-medium text-gray-500">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {books.map((book) => (
                <tr key={book.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="relative w-12 h-16 bg-gray-100 rounded overflow-hidden flex-shrink-0">
                        {book.imagePath ? (
                          <Image
                            src={book.imagePath}
                            alt={book.title}
                            fill
                            className="object-cover"
                          />
                        ) : (
                          <div className="flex items-center justify-center h-full text-gray-300 text-xs">
                            No img
                          </div>
                        )}
                      </div>
                      <div>
                        <p className="font-medium">{book.title}</p>
                        <p className="text-sm text-gray-500">{book.author}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    KES {book.price.toLocaleString()}
                  </td>
                  <td className="px-6 py-4">
                    <span
                      className={
                        book.stock > 0 ? "text-green-600" : "text-red-500"
                      }
                    >
                      {book.stock}
                    </span>
                  </td>
                  <td className="px-6 py-4">{book._count.orders}</td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex justify-end gap-2">
                      <Link
                        href={`/book/${book.id}`}
                        className="text-primary-600 hover:underline text-sm"
                      >
                        View
                      </Link>
                      <Link
                        href={`/admin/books/${book.id}/edit`}
                        className="text-primary-600 hover:underline text-sm"
                      >
                        Edit
                      </Link>
                      <DeleteBookButton bookId={book.id} />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
