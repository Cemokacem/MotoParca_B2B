import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-options';
import { prisma } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function DELETE(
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

    await prisma.address.delete({
      where: { id: params.id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Address delete error:', error);
    return NextResponse.json(
      { error: 'Adres silinirken hata oluştu' },
      { status: 500 }
    );
  }
}
