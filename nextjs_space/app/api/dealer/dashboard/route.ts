import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-options';
import { prisma } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user) {
      return NextResponse.json(
        { error: 'Oturum gerekli' },
        { status: 401 }
      );
    }

    const userId = (session.user as any).id;

    // Get order stats
    const [totalOrders, pendingOrders, orders] = await Promise.all([
      prisma.order.count({ where: { userId } }),
      prisma.order.count({ where: { userId, status: 'PENDING' } }),
      prisma.order.findMany({
        where: { userId },
        select: { totalAmount: true },
      }),
    ]);

    const totalSpent = orders.reduce(
      (sum, order) => sum + Number(order.totalAmount),
      0
    );

    // Get recent orders
    const recentOrders = await prisma.order.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: 5,
      include: {
        items: true,
      },
    });

    const serializedOrders = recentOrders.map((order) => ({
      ...order,
      subtotal: Number(order.subtotal),
      discountAmount: Number(order.discountAmount),
      taxAmount: Number(order.taxAmount),
      totalAmount: Number(order.totalAmount),
    }));

    return NextResponse.json({
      stats: {
        totalOrders,
        pendingOrders,
        totalSpent,
      },
      recentOrders: serializedOrders,
    });
  } catch (error) {
    console.error('Dashboard fetch error:', error);
    return NextResponse.json(
      { error: 'Dashboard yüklenirken hata oluştu' },
      { status: 500 }
    );
  }
}
