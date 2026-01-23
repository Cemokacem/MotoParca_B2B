import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-options';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session || (session.user as any).role !== 'ADMIN') {
      return NextResponse.json({ error: 'Yetkisiz erişim' }, { status: 401 });
    }

    const deals = await prisma.deal.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        lead: true,
        activities: { take: 5, orderBy: { createdAt: 'desc' } },
      },
    });

    return NextResponse.json(deals);
  } catch (error) {
    console.error('Deals fetch error:', error);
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
    const deal = await prisma.deal.create({
      data: {
        title: body.title,
        leadId: body.leadId,
        stage: body.stage || 'INITIAL_CONTACT',
        amount: body.amount,
        probability: body.probability || 10,
        expectedCloseDate: body.expectedCloseDate ? new Date(body.expectedCloseDate) : null,
        notes: body.notes,
      },
    });

    await prisma.activity.create({
      data: {
        type: 'DEAL_CREATED',
        description: `"${deal.title}" anlaşması oluşturuldu.`,
        dealId: deal.id,
      },
    });

    return NextResponse.json(deal, { status: 201 });
  } catch (error) {
    console.error('Deal create error:', error);
    return NextResponse.json({ error: 'Kayıt oluşturulamadı' }, { status: 500 });
  }
}
