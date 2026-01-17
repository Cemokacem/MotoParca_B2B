import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-options';
import { prisma } from '@/lib/db';

export const dynamic = 'force-dynamic';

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
      return NextResponse.json({ addresses: [] });
    }

    const addresses = await prisma.address.findMany({
      where: { dealerId },
      orderBy: { isDefault: 'desc' },
    });

    return NextResponse.json({ addresses });
  } catch (error) {
    console.error('Addresses fetch error:', error);
    return NextResponse.json(
      { error: 'Adresler yüklenirken hata oluştu' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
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
        { status: 400 }
      );
    }

    const body = await req.json();
    const { title, street, district, city, postalCode, contactPerson, contactPhone } = body ?? {};

    if (!title || !street || !city) {
      return NextResponse.json(
        { error: 'Zorunlu alanları doldurun' },
        { status: 400 }
      );
    }

    // Check if this is the first address
    const existingCount = await prisma.address.count({ where: { dealerId } });
    const isDefault = existingCount === 0;

    const address = await prisma.address.create({
      data: {
        dealerId,
        title,
        street,
        district: district || null,
        city,
        postalCode: postalCode || null,
        contactPerson: contactPerson || null,
        contactPhone: contactPhone || null,
        isDefault,
      },
    });

    return NextResponse.json({ address }, { status: 201 });
  } catch (error) {
    console.error('Address create error:', error);
    return NextResponse.json(
      { error: 'Adres oluşturulurken hata oluştu' },
      { status: 500 }
    );
  }
}
