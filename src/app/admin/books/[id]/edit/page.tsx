import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import { BookForm } from "@/components/BookForm";

export default async function EditBookPage({
  params,
}: {
  params: { id: string };
}) {
  const book = await prisma.book.findUnique({
    where: { id: params.id },
  });

  if (!book) notFound();

  return (
    <div>
      <h1 className="text-3xl font-bold mb-8">Edit Book</h1>
      <BookForm book={book} />
    </div>
  );
}
