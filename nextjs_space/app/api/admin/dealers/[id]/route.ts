import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-options';
import { prisma } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || (session.user as any).role !== 'ADMIN') {
      return NextResponse.json({ error: 'Yetkisiz' }, { status: 403 });
    }

    const dealer = await prisma.dealer.findUnique({
      where: { id: params.id },
      include: {
        user: { include: { orders: { orderBy: { createdAt: 'desc' }, include: { items: true } } } },
        addresses: true,
      },
    });

    if (!dealer) {
      return NextResponse.json({ error: 'Bayi bulunamadı' }, { status: 404 });
    }

    const totalSpent = (dealer.user?.orders ?? []).reduce((sum, o) => sum + Number(o.totalAmount), 0);
    const orders = (dealer.user?.orders ?? []).map((o) => ({ ...o, totalAmount: Number(o.totalAmount) }));

    return NextResponse.json({
      dealer: {
        ...dealer,
        discountRate: Number(dealer.discountRate),
        creditLimit: dealer.creditLimit ? Number(dealer.creditLimit) : null,
        totalSpent,
        orders,
      },
    });
  } catch (error) {
    console.error('Admin dealer detail error:', error);
    return NextResponse.json({ error: 'Bayi yüklenemedi' }, { status: 500 });
  }
}

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || (session.user as any).role !== 'ADMIN') {
      return NextResponse.json({ error: 'Yetkisiz' }, { status: 403 });
    }

    const body = await req.json();
    const { discountRate, isActive } = body ?? {};

    const updateData: any = {};
    if (discountRate !== undefined) updateData.discountRate = discountRate;
    if (isActive !== undefined) updateData.isActive = isActive;

    const dealer = await prisma.dealer.update({ where: { id: params.id }, data: updateData });

    return NextResponse.json({ dealer: { ...dealer, discountRate: Number(dealer.discountRate) } });
  } catch (error) {
    console.error('Admin dealer update error:', error);
    return NextResponse.json({ error: 'Bayi güncellenemedi' }, { status: 500 });
  }
}
