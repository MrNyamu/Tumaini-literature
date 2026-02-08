import { PrismaClient } from '@prisma/client';
import { booksData } from '../src/lib/books-data';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Create a demo admin user
  const adminUser = await prisma.user.upsert({
    where: { email: 'admin@tumaini.lit' },
    update: {},
    create: {
      email: 'admin@tumaini.lit',
      name: 'Admin User',
      role: 'admin',
      permissions: 'admin',
    },
  });

  console.log('👤 Created admin user:', adminUser.email);

  // Clear existing data in the correct order (orders first, then books)
  await prisma.order.deleteMany();
  await prisma.book.deleteMany();
  
  // Create books
  for (const bookData of booksData) {
    await prisma.book.create({
      data: {
        id: bookData.id,
        title: bookData.title,
        author: bookData.author,
        description: bookData.description,
        price: bookData.price,
        stock: bookData.stock,
        imagePath: bookData.imagePath,
        createdBy: adminUser.id,
      },
    });
  }

  const bookCount = await prisma.book.count();
  console.log(`📚 Created ${bookCount} books`);

  // Create some sample orders
  const sampleOrders = [
    {
      bookId: "1",
      quantity: 2,
      totalAmount: 10,
      phoneNumber: "0712345678",
      status: "completed",
      mpesaReceiptNumber: "QGH123456789"
    },
    {
      bookId: "2", 
      quantity: 1,
      totalAmount: 5,
      phoneNumber: "0723456789",
      status: "completed",
      mpesaReceiptNumber: "QGH987654321"
    },
    {
      bookId: "7",
      quantity: 3,
      totalAmount: 30,
      phoneNumber: "0734567890",
      status: "pending",
    }
  ];
  
  for (const orderData of sampleOrders) {
    await prisma.order.create({
      data: orderData,
    });
  }

  const orderCount = await prisma.order.count();
  console.log(`🛒 Created ${orderCount} sample orders`);

  console.log('✅ Database seeded successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });