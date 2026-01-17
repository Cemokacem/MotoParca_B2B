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

    const [totalOrders, pendingOrders, totalDealers, totalProducts, orders] = await Promise.all([
      prisma.order.count(),
      prisma.order.count({ where: { status: 'PENDING' } }),
      prisma.dealer.count({ where: { isActive: true } }),
      prisma.product.count({ where: { isActive: true } }),
      prisma.order.findMany({ select: { totalAmount: true } }),
    ]);

    const totalRevenue = orders.reduce((sum, o) => sum + Number(o.totalAmount), 0);

    const recentOrders = await prisma.order.findMany({
      orderBy: { createdAt: 'desc' },
      take: 10,
      include: { user: { include: { dealer: true } }, items: true },
    });

    // Chart data - last 7 days
    const chartData: any[] = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      date.setHours(0, 0, 0, 0);
      const nextDate = new Date(date);
      nextDate.setDate(nextDate.getDate() + 1);

      const dayOrders = await prisma.order.findMany({
        where: { createdAt: { gte: date, lt: nextDate } },
        select: { totalAmount: true },
      });

      chartData.push({
        date: date.toLocaleDateString('tr-TR', { day: '2-digit', month: 'short' }),
        revenue: dayOrders.reduce((sum, o) => sum + Number(o.totalAmount), 0),
        orders: dayOrders.length,
      });
    }

    return NextResponse.json({
      stats: { totalOrders, pendingOrders, totalDealers, totalProducts, totalRevenue },
      recentOrders: recentOrders.map((o) => ({ ...o, totalAmount: Number(o.totalAmount) })),
      chartData,
    });
  } catch (error) {
    console.error('Admin dashboard error:', error);
    return NextResponse.json({ error: 'Dashboard yüklenemedi' }, { status: 500 });
  }
}
