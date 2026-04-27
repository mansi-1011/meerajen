import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

/**
 * Deduct stock, mark order CONFIRMED + PAID. Call only after payment is verified (or demo).
 */
export async function fulfillOrderAfterPayment(
  orderId: number,
  paymentMethod: string
): Promise<void> {
  await prisma.$transaction(async (tx) => {
    const order = await tx.order.findFirst({
      where: { id: orderId, status: 'PENDING' },
      include: { items: true },
    });

    if (!order) {
      throw new Error('Order not found or already processed');
    }

    await Promise.all(
      order.items.map((item) =>
        tx.product.update({
          where: { id: item.productId },
          data: { stockCount: { decrement: item.quantity } },
        })
      )
    );

    await tx.order.update({
      where: { id: orderId },
      data: {
        status: 'CONFIRMED',
        paymentStatus: 'PAID',
        paymentMethod,
      },
    });
  });
}
