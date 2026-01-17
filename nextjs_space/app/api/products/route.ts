import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export const dynamic = 'force-dynamic';

/**
 * TODO: SAP Integration
 * This endpoint will connect to SAP OData service
 * SAP Module: MM (Material Management)
 * OData Service: /sap/opu/odata/sap/API_PRODUCT_SRV
 * Entity: A_Product
 * Fields mapping:
 *   - sku -> Material (MATNR)
 *   - name -> ProductDescription
 *   - listPrice -> StandardPrice from MBEW
 *   - stockQuantity -> UnrestrictedStock from MARD
 */

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const categoryId = searchParams.get('categoryId');
    const search = searchParams.get('search');
    const limit = parseInt(searchParams.get('limit') || '100');

    const where: any = {
      isActive: true,
    };

    if (categoryId) {
      where.categoryId = categoryId;
    }

    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { sku: { contains: search, mode: 'insensitive' } },
      ];
    }

    const products = await prisma.product.findMany({
      where,
      include: {
        category: true,
      },
      orderBy: { name: 'asc' },
      take: limit,
    });

    // Convert Decimal to number for JSON serialization
    const serializedProducts = products.map((p) => ({
      ...p,
      listPrice: Number(p.listPrice),
      dealerPrice: Number(p.dealerPrice),
      weight: p.weight ? Number(p.weight) : null,
    }));

    return NextResponse.json({ products: serializedProducts });
  } catch (error) {
    console.error('Products fetch error:', error);
    return NextResponse.json(
      { error: 'Ürünler yüklenirken hata oluştu' },
      { status: 500 }
    );
  }
}
