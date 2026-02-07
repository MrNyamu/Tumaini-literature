import { BookForm } from "@/components/BookForm";

export default function NewBookPage() {
  return (
    <div>
      <h1 className="text-3xl font-bold mb-8">Add New Book</h1>
      <BookForm />
    </div>
  );
}
