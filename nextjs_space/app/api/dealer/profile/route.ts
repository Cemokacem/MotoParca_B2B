import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-options';
import { prisma } from '@/lib/db';

export const dynamic = 'force-dynamic';

/**
 * TODO: SAP Integration
 * SAP Module: SD (Customer Master)
 * OData Service: /sap/opu/odata/sap/API_BUSINESS_PARTNER
 * Entity: A_Customer
 */

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user) {
      return NextResponse.json(
        { error: 'Oturum gerekli' },
        { status: 401 }
      );
    }

    const dealerId = (session.user as any).dealerId;

    if (!dealerId) {
      return NextResponse.json(
        { error: 'Bayi bilgisi bulunamadı' },
        { status: 404 }
      );
    }

    const dealer = await prisma.dealer.findUnique({
      where: { id: dealerId },
      include: {
        addresses: {
          orderBy: { isDefault: 'desc' },
        },
      },
    });

    if (!dealer) {
      return NextResponse.json(
        { error: 'Bayi bulunamadı' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      dealer: {
        ...dealer,
        creditLimit: dealer.creditLimit ? Number(dealer.creditLimit) : null,
        discountRate: Number(dealer.discountRate),
      },
      addresses: dealer.addresses,
    });
  } catch (error) {
    console.error('Profile fetch error:', error);
    return NextResponse.json(
      { error: 'Profil yüklenirken hata oluştu' },
      { status: 500 }
    );
  }
}
