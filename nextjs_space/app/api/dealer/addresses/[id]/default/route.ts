import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-options';
import { prisma } from '@/lib/db';

export const dynamic = 'force-dynamic';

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

    const dealerId = (session.user as any).dealerId;

    const address = await prisma.address.findFirst({
      where: { id: params.id, dealerId },
    });

    if (!address) {
      return NextResponse.json(
        { error: 'Adres bulunamadı' },
        { status: 404 }
      );
    }

    // Remove default from all addresses
    await prisma.address.updateMany({
      where: { dealerId },
      data: { isDefault: false },
    });

    // Set new default
    await prisma.address.update({
      where: { id: params.id },
      data: { isDefault: true },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Address default update error:', error);
    return NextResponse.json(
      { error: 'Adres güncellenirken hata oluştu' },
      { status: 500 }
    );
  }
}
