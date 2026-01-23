import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-options';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || (session.user as any).role !== 'ADMIN') {
      return NextResponse.json({ error: 'Yetkisiz erişim' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const type = searchParams.get('type');

    const messages = await prisma.message.findMany({
      where: type ? { type: type as any } : undefined,
      orderBy: { createdAt: 'desc' },
      include: { template: true },
      take: 100,
    });

    const templates = await prisma.messageTemplate.findMany({
      orderBy: { name: 'asc' },
    });

    return NextResponse.json({ messages, templates });
  } catch (error) {
    console.error('Messages fetch error:', error);
    return NextResponse.json({ error: 'Veriler alınamadı' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || (session.user as any).role !== 'ADMIN') {
      return NextResponse.json({ error: 'Yetkisiz erişim' }, { status: 401 });
    }

    const body = await req.json();
    
    // Simulate sending message
    const message = await prisma.message.create({
      data: {
        templateId: body.templateId,
        type: body.type,
        direction: 'OUTBOUND',
        recipientType: body.recipientType,
        recipientId: body.recipientId,
        recipientEmail: body.recipientEmail,
        recipientPhone: body.recipientPhone,
        subject: body.subject,
        content: body.content,
        status: 'SENT',
        sentAt: new Date(),
      },
    });

    // Simulate delivery after 2 seconds (in real app, this would be webhook)
    setTimeout(async () => {
      await prisma.message.update({
        where: { id: message.id },
        data: { status: 'DELIVERED', deliveredAt: new Date() },
      });
    }, 2000);

    return NextResponse.json(message, { status: 201 });
  } catch (error) {
    console.error('Message send error:', error);
    return NextResponse.json({ error: 'Mesaj gönderilemedi' }, { status: 500 });
  }
}
