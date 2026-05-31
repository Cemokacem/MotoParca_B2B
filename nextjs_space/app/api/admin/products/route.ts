import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-options';
import { prisma } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || (session.user as any).role !== 'ADMIN') {
      return NextResponse.json({ error: 'Yetkisiz' }, { status: 403 });
    }

    const body = await req.json();
    const { sku, name, description, categoryId, listPrice, dealerPrice, stockQuantity, minOrderQty, unit, brand, modelYear, weight, dimensions, imageUrl } = body ?? {};

    if (!sku || !name || !categoryId || listPrice === undefined || dealerPrice === undefined) {
      return NextResponse.json({ error: 'Zorunlu alanlar eksik (sku, name, categoryId, listPrice, dealerPrice)' }, { status: 400 });
    }

    const existing = await prisma.product.findUnique({ where: { sku } });
    if (existing) {
      return NextResponse.json({ error: 'Bu SKU zaten mevcut' }, { status: 400 });
    }

    const product = await prisma.product.create({
      data: {
        sku,
        name,
        description: description || null,
        categoryId,
        listPrice,
        dealerPrice,
        stockQuantity: stockQuantity ?? 0,
        minOrderQty: minOrderQty ?? 1,
        unit: unit || 'ADET',
        brand: brand || null,
        modelYear: modelYear || null,
        weight: weight || null,
        dimensions: dimensions || null,
        imageUrl: imageUrl || null,
      },
    });

    return NextResponse.json({
      product: { ...product, listPrice: Number(product.listPrice), dealerPrice: Number(product.dealerPrice) },
    }, { status: 201 });
  } catch (error) {
    console.error('Admin product create error:', error);
    return NextResponse.json({ error: 'Ürün oluşturulamadı' }, { status: 500 });
  }
}
