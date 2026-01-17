import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-options';
import { prisma } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || (session.user as any).role !== 'ADMIN') {
      return NextResponse.json({ error: 'Yetkisiz' }, { status: 403 });
    }

    const body = await req.json();
    const { stockQuantity, listPrice, dealerPrice, isActive } = body ?? {};

    const updateData: any = {};
    if (stockQuantity !== undefined) updateData.stockQuantity = stockQuantity;
    if (listPrice !== undefined) updateData.listPrice = listPrice;
    if (dealerPrice !== undefined) updateData.dealerPrice = dealerPrice;
    if (isActive !== undefined) updateData.isActive = isActive;

    const product = await prisma.product.update({ where: { id: params.id }, data: updateData });

    return NextResponse.json({
      product: { ...product, listPrice: Number(product.listPrice), dealerPrice: Number(product.dealerPrice) },
    });
  } catch (error) {
    console.error('Admin product update error:', error);
    return NextResponse.json({ error: 'Ürün güncellenemedi' }, { status: 500 });
  }
}
