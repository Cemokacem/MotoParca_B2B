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
    const { name, description, categoryId, listPrice, dealerPrice, stockQuantity, minOrderQty, unit, brand, modelYear, weight, dimensions, imageUrl, isActive } = body ?? {};

    const updateData: any = {};
    if (name !== undefined) updateData.name = name;
    if (description !== undefined) updateData.description = description;
    if (categoryId !== undefined) updateData.categoryId = categoryId;
    if (listPrice !== undefined) updateData.listPrice = listPrice;
    if (dealerPrice !== undefined) updateData.dealerPrice = dealerPrice;
    if (stockQuantity !== undefined) updateData.stockQuantity = stockQuantity;
    if (minOrderQty !== undefined) updateData.minOrderQty = minOrderQty;
    if (unit !== undefined) updateData.unit = unit;
    if (brand !== undefined) updateData.brand = brand;
    if (modelYear !== undefined) updateData.modelYear = modelYear;
    if (weight !== undefined) updateData.weight = weight;
    if (dimensions !== undefined) updateData.dimensions = dimensions;
    if (imageUrl !== undefined) updateData.imageUrl = imageUrl;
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

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || (session.user as any).role !== 'ADMIN') {
      return NextResponse.json({ error: 'Yetkisiz' }, { status: 403 });
    }

    await prisma.product.delete({ where: { id: params.id } });
    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('Admin product delete error:', error);
    if (error?.code === 'P2003') {
      return NextResponse.json({ error: 'Bu ürün siparişlerde kullanıldığı için silinemez' }, { status: 400 });
    }
    return NextResponse.json({ error: 'Ürün silinemedi' }, { status: 500 });
  }
}
