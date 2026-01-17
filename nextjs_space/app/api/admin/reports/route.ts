import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-options';
import { prisma } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || (session.user as any).role !== 'ADMIN') {
      return NextResponse.json({ error: 'Yetkisiz' }, { status: 403 });
    }

    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const [monthlyOrdersData, allOrders, activeDealers, ordersByStatus] = await Promise.all([
      prisma.order.findMany({ where: { createdAt: { gte: startOfMonth } }, select: { totalAmount: true } }),
      prisma.order.findMany({ select: { totalAmount: true } }),
      prisma.dealer.count({ where: { isActive: true } }),
      prisma.order.groupBy({ by: ['status'], _count: { status: true } }),
    ]);

    const monthlyRevenue = monthlyOrdersData.reduce((sum, o) => sum + Number(o.totalAmount), 0);
    const monthlyOrders = monthlyOrdersData.length;
    const avgOrderValue = allOrders.length > 0 ? allOrders.reduce((sum, o) => sum + Number(o.totalAmount), 0) / allOrders.length : 0;

    // Daily sales for last 30 days
    const dailySales: any[] = [];
    for (let i = 29; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      date.setHours(0, 0, 0, 0);
      const nextDate = new Date(date);
      nextDate.setDate(nextDate.getDate() + 1);

      const dayOrders = await prisma.order.findMany({
        where: { createdAt: { gte: date, lt: nextDate } },
        select: { totalAmount: true },
      });

      dailySales.push({
        date: date.toLocaleDateString('tr-TR', { day: '2-digit', month: 'short' }),
        revenue: dayOrders.reduce((sum, o) => sum + Number(o.totalAmount), 0),
        orders: dayOrders.length,
      });
    }

    // Top products
    const topProductsRaw = await prisma.orderItem.groupBy({
      by: ['productId'],
      _sum: { quantity: true, totalPrice: true },
      orderBy: { _sum: { quantity: 'desc' } },
      take: 10,
    });

    const topProducts = await Promise.all(
      topProductsRaw.map(async (item) => {
        const product = await prisma.product.findUnique({ where: { id: item.productId } });
        return {
          name: product?.name ?? 'Bilinmiyor',
          quantity: item._sum.quantity ?? 0,
          revenue: Number(item._sum.totalPrice ?? 0),
        };
      })
    );

    // Top dealers
    const dealersWithOrders = await prisma.dealer.findMany({
      where: { isActive: true },
      include: { user: { include: { orders: { select: { totalAmount: true } } } } },
    });

    const topDealers = dealersWithOrders
      .map((d) => ({
        id: d.id,
        companyName: d.companyName,
        orderCount: d.user?.orders?.length ?? 0,
        totalSpent: (d.user?.orders ?? []).reduce((sum, o) => sum + Number(o.totalAmount), 0),
      }))
      .sort((a, b) => b.totalSpent - a.totalSpent)
      .slice(0, 10);

    return NextResponse.json({
      monthlyRevenue,
      monthlyOrders,
      avgOrderValue,
      activeDealers,
      dailySales,
      topProducts,
      topDealers,
      orderStatusDistribution: ordersByStatus.map((s) => ({ status: s.status, count: s._count.status })),
    });
  } catch (error) {
    console.error('Admin reports error:', error);
    return NextResponse.json({ error: 'Raporlar yüklenemedi' }, { status: 500 });
  }
}
