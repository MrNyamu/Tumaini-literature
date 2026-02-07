import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Tumaini Literature - Book Store",
  description: "Browse and purchase books with M-Pesa",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-gray-50">
        <nav className="bg-white shadow-sm border-b">
          <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
            <a href="/" className="text-xl font-bold text-primary-700">
              Tumaini Literature
            </a>
            <div className="flex gap-4">
              <a href="/" className="text-gray-600 hover:text-primary-600">
                Books
              </a>
              <a
                href="/admin/books"
                className="text-gray-600 hover:text-primary-600"
              >
                Manage
              </a>
            </div>
          </div>
        </nav>
        <main className="max-w-6xl mx-auto px-4 py-8">{children}</main>
      </body>
    </html>
  );
}
