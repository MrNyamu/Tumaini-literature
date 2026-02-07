"use client";

import { useRouter } from "next/navigation";

export function DeleteBookButton({ bookId }: { bookId: string }) {
  const router = useRouter();

  async function handleDelete() {
    if (!confirm("Are you sure you want to delete this book?")) return;

    const res = await fetch(`/api/books/${bookId}`, { method: "DELETE" });
    if (res.ok) {
      router.refresh();
    }
  }

  return (
    <button
      onClick={handleDelete}
      className="text-red-500 hover:underline text-sm"
    >
      Delete
    </button>
  );
}
