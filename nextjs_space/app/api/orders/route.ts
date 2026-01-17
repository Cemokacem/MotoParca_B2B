import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-options';
import { prisma } from '@/lib/db';
import { generateOrderNumber } from '@/lib/utils';

export const dynamic = 'force-dynamic';

/**
 * TODO: SAP Integration
 * This endpoint will create Sales Order in SAP
 * SAP Module: SD (Sales and Distribution)
 * OData Service: /sap/opu/odata/sap/API_SALES_ORDER_SRV
 * BAPI: BAPI_SALESORDER_CREATEFROMDAT2
 * 
 * Required SAP Fields:
 *   - VBELN (Sales Order Number) -> orderNumber
 *   - KUNNR (Customer Number) -> dealer.sapCustomerId
 *   - MATNR (Material Number) -> product.sapMaterialNo
 *   - KWMENG (Order Quantity) -> quantity
 *   - NETWR (Net Value) -> totalAmount
 */

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user) {
      return NextResponse.json(
        { error: 'Oturum gerekli' },
        { status: 401 }
      );
    }

    const body = await req.json();
    const { items, addressId, customerNote } = body ?? {};

    if (!items || (items ?? []).length === 0) {
      return NextResponse.json(
        { error: 'Sipariş kalemleri gerekli' },
        { status: 400 }
      );
    }

    const userId = (session.user as any).id;

    // Get dealer info for discount
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: { dealer: true },
    });

    const discountRate = Number(user?.dealer?.discountRate ?? 0) / 100;

    // Calculate totals
    let subtotal = 0;
    const orderItems: any[] = [];

    for (const item of items) {
      const product = await prisma.product.findUnique({
        where: { id: item.productId },
      });

      if (!product) {
        return NextResponse.json(
          { error: `Ürün bulunamadı: ${item.productId}` },
          { status: 400 }
        );
      }

      if (product.stockQuantity < item.quantity) {
        return NextResponse.json(
          { error: `Yetersiz stok: ${product.name}` },
          { status: 400 }
        );
      }

      const unitPrice = Number(product.dealerPrice);
      const totalPrice = unitPrice * item.quantity;
      subtotal += totalPrice;

      orderItems.push({
        productId: product.id,
        quantity: item.quantity,
        unitPrice,
        discountRate: discountRate * 100,
        totalPrice: totalPrice * (1 - discountRate),
      });
    }

    const discountAmount = subtotal * discountRate;
    const taxRate = 0.20; // %20 KDV
    const taxableAmount = subtotal - discountAmount;
    const taxAmount = taxableAmount * taxRate;
    const totalAmount = taxableAmount + taxAmount;

    // Create order
    const order = await prisma.order.create({
      data: {
        orderNumber: generateOrderNumber(),
        userId,
        addressId: addressId || null,
        status: 'PENDING',
        subtotal,
        discountAmount,
        taxAmount,
        totalAmount,
        customerNote: customerNote || null,
        items: {
          create: orderItems,
        },
      },
      include: {
        items: {
          include: { product: true },
        },
        address: true,
      },
    });

    // Update stock
    for (const item of items) {
      await prisma.product.update({
        where: { id: item.productId },
        data: {
          stockQuantity: {
            decrement: item.quantity,
          },
        },
      });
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
      })),
    };

    return NextResponse.json({ order: serializedOrder }, { status: 201 });
  } catch (error) {
    console.error('Order create error:', error);
    return NextResponse.json(
      { error: 'Sipariş oluşturulurken hata oluştu' },
      { status: 500 }
    );
  }
}
