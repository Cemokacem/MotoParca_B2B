import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-options';
import { prisma } from '@/lib/db';

export const dynamic = 'force-dynamic';

/**
 * TODO: SAP Integration
 * SAP Module: SD (Sales and Distribution)
 * OData Service: /sap/opu/odata/sap/API_SALES_ORDER_SRV
 * Entity: A_SalesOrder('{sapOrderNumber}')
 */

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user) {
      return NextResponse.json(
        { error: 'Oturum gerekli' },
        { status: 401 }
      );
    }

    const userId = (session.user as any).id;
    const isAdmin = (session.user as any).role === 'ADMIN';

    const order = await prisma.order.findUnique({
      where: { id: params.id },
      include: {
        user: {
          include: { dealer: true },
        },
        address: true,
        items: {
          include: { product: true },
        },
      },
    });

    if (!order) {
      return NextResponse.json(
        { error: 'Sipariş bulunamadı' },
        { status: 404 }
      );
    }

    // Check authorization
    if (!isAdmin && order.userId !== userId) {
      return NextResponse.json(
        { error: 'Yetkiniz yok' },
        { status: 403 }
      );
    }

    // Serialize decimals
    const serializedOrder = {
      ...order,
      subtotal: Number(order.subtotal),
      discountAmount: Number(order.discountAmount),
      taxAmount: Number(order.taxAmount),
      totalAmount: Number(order.totalAmount),
      items: order.items.map((item) => ({
        ...item,
        unitPrice: Number(item.unitPrice),
        discountRate: Number(item.discountRate),
        totalPrice: Number(item.totalPrice),
        product: item.product ? {
          ...item.product,
          listPrice: Number(item.product.listPrice),
          dealerPrice: Number(item.product.dealerPrice),
        } : null,
      })),
    };

    return NextResponse.json({ order: serializedOrder });
  } catch (error) {
    console.error('Order fetch error:', error);
    return NextResponse.json(
      { error: 'Sipariş yüklenirken hata oluştu' },
      { status: 500 }
    );
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user) {
      return NextResponse.json(
        { error: 'Oturum gerekli' },
        { status: 401 }
      );
    }

    const isAdmin = (session.user as any).role === 'ADMIN';

    if (!isAdmin) {
      return NextResponse.json(
        { error: 'Admin yetkisi gerekli' },
        { status: 403 }
      );
    }

    const body = await req.json();
    const { status, trackingNumber, internalNote } = body ?? {};

    const updateData: any = {};

    if (status) {
      updateData.status = status;
      if (status === 'SHIPPED') {
        updateData.shippedAt = new Date();
      } else if (status === 'DELIVERED') {
        updateData.deliveredAt = new Date();
      }
    }

    if (trackingNumber !== undefined) {
      updateData.trackingNumber = trackingNumber;
    }

    if (internalNote !== undefined) {
      updateData.internalNote = internalNote;
    }

    const order = await prisma.order.update({
      where: { id: params.id },
      data: updateData,
      include: {
        user: { include: { dealer: true } },
        items: { include: { product: true } },
      },
    });

    return NextResponse.json({
      order: {
        ...order,
        subtotal: Number(order.subtotal),
        discountAmount: Number(order.discountAmount),
        taxAmount: Number(order.taxAmount),
        totalAmount: Number(order.totalAmount),
      },
    });
  } catch (error) {
    console.error('Order update error:', error);
    return NextResponse.json(
      { error: 'Sipariş güncellenirken hata oluştu' },
      { status: 500 }
    );
  }
}
