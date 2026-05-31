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
    const { companyName, taxOffice, phone, fax, website, discountRate, creditLimit, paymentTerms, isActive, sapCustomerId, userName, userEmail } = body ?? {};

    const updateData: any = {};
    if (companyName !== undefined) updateData.companyName = companyName;
    if (taxOffice !== undefined) updateData.taxOffice = taxOffice;
    if (phone !== undefined) updateData.phone = phone;
    if (fax !== undefined) updateData.fax = fax;
    if (website !== undefined) updateData.website = website;
    if (discountRate !== undefined) updateData.discountRate = discountRate;
    if (creditLimit !== undefined) updateData.creditLimit = creditLimit;
    if (paymentTerms !== undefined) updateData.paymentTerms = paymentTerms;
    if (isActive !== undefined) updateData.isActive = isActive;
    if (sapCustomerId !== undefined) updateData.sapCustomerId = sapCustomerId || null;

    const dealer = await prisma.dealer.update({ where: { id: params.id }, data: updateData });

    // Update user name/email if provided
    if (userName !== undefined || userEmail !== undefined) {
      const userUpdate: any = {};
      if (userName !== undefined) userUpdate.name = userName;
      if (userEmail !== undefined) userUpdate.email = userEmail;
      await prisma.user.update({ where: { id: dealer.userId }, data: userUpdate });
    }

    return NextResponse.json({ dealer: { ...dealer, discountRate: Number(dealer.discountRate), creditLimit: dealer.creditLimit ? Number(dealer.creditLimit) : null } });
  } catch (error) {
    console.error('Admin dealer update error:', error);
    return NextResponse.json({ error: 'Bayi güncellenemedi' }, { status: 500 });
  }
}
