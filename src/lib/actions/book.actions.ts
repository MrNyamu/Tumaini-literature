"use server";

import { revalidatePath } from "next/cache";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";

interface BookImageInput {
  imagePath: string;
  isPrimary: boolean;
  altText?: string;
  sortOrder: number;
}

interface BookInput {
  title: string;
  author: string;
  description: string;
  price: number;
  stock: number;
  imagePath: string | null;
  images: Partial<BookImageInput>[];
}

interface UpdateBookInput extends BookInput {
  id: string;
}

export async function addBook(data: BookInput) {
  try {
    const { images, ...bookData } = data;

    const newBook = await prisma.book.create({
      data: {
        ...bookData,
        images: {
          create: images.map(img => ({
            imagePath: img.imagePath!,
            isPrimary: img.isPrimary!,
            altText: img.altText,
            sortOrder: img.sortOrder!,
          })),
        },
      },
    });

    revalidatePath("/admin/books");
    return newBook;
  } catch (error) {
    console.error("Failed to add book:", error);
    throw new Error("Failed to add book.");
  }
}

export async function updateBook(data: UpdateBookInput) {
  try {
    const { id, images, ...bookData } = data;

    // Ensure only one image is primary
    let primaryImageFound = false;
    const processedImages = images.map(img => {
      if (img.isPrimary && !primaryImageFound) {
        primaryImageFound = true;
        return img;
      }
      return { ...img, isPrimary: false };
    });

    if (!primaryImageFound && processedImages.length > 0) {
      processedImages[0].isPrimary = true;
    }

    const transaction = await prisma.$transaction(async (tx) => {
      const book = await tx.book.update({
        where: { id },
        data: {
          ...bookData,
          imagePath: processedImages.find(img => img.isPrimary)?.imagePath || processedImages[0]?.imagePath || null,
        },
      });

      const existingImages = await tx.bookImage.findMany({ where: { bookId: id } });
      const existingImagePaths = existingImages.map(img => img.imagePath);
      const newImagePaths = processedImages.map(img => img.imagePath);

      // Delete images that are no longer in the list
      const imagesToDelete = existingImages.filter(img => !newImagePaths.includes(img.imagePath));
      if (imagesToDelete.length > 0) {
        await tx.bookImage.deleteMany({
          where: { id: { in: imagesToDelete.map(img => img.id) } },
        });
      }

      // Upsert images
      for (const [index, image] of processedImages.entries()) {
        await tx.bookImage.upsert({
          where: { id: image.id || '' },
          update: {
            isPrimary: image.isPrimary,
            sortOrder: index,
            altText: image.altText,
          },
          create: {
            bookId: id,
            imagePath: image.imagePath!,
            isPrimary: image.isPrimary!,
            altText: image.altText,
            sortOrder: index,
          },
        });
      }
      
      return book;
    });


    revalidatePath(`/admin/books`);
    revalidatePath(`/book/${id}`);

    return transaction;
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      console.error("Prisma error:", error.message);
    } else {
      console.error("Unknown error:", error);
    }
    throw new Error("Failed to update book.");
  }
}
