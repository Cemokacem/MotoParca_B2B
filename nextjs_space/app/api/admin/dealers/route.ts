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

    const dealers = await prisma.dealer.findMany({
      include: { user: { include: { orders: { select: { totalAmount: true } } } }, _count: { select: { addresses: true } } },
      orderBy: { createdAt: 'desc' },
    });

    const dealersWithStats = dealers.map((d) => {
      const totalSpent = (d.user?.orders ?? []).reduce((sum, o) => sum + Number(o.totalAmount), 0);
      return {
        ...d,
        discountRate: Number(d.discountRate),
        creditLimit: d.creditLimit ? Number(d.creditLimit) : null,
        totalSpent,
        _count: { orders: d.user?.orders?.length ?? 0 },
      };
    });

    return NextResponse.json({ dealers: dealersWithStats });
  } catch (error) {
    console.error('Admin dealers error:', error);
    return NextResponse.json({ error: 'Bayiler yüklenemedi' }, { status: 500 });
  }
}
