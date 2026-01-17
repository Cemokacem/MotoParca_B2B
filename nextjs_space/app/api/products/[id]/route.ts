import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export const dynamic = 'force-dynamic';

/**
 * TODO: SAP Integration
 * This endpoint will connect to SAP OData service
 * SAP Module: MM (Material Management)
 * OData Service: /sap/opu/odata/sap/API_PRODUCT_SRV
 * Entity: A_Product('{sapMaterialNo}')
 */

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const product = await prisma.product.findUnique({
      where: { id: params.id },
      include: {
        category: true,
      },
    });

    if (!product) {
      return NextResponse.json(
        { error: 'Ürün bulunamadı' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      product: {
        ...product,
        listPrice: Number(product.listPrice),
        dealerPrice: Number(product.dealerPrice),
        weight: product.weight ? Number(product.weight) : null,
      },
    });
  } catch (error) {
    console.error('Product fetch error:', error);
    return NextResponse.json(
      { error: 'Ürün yüklenirken hata oluştu' },
      { status: 500 }
    );
  }
}
