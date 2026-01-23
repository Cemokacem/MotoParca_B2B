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

    const automations = await prisma.automation.findMany({
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json(automations);
  } catch (error) {
    console.error('Automations fetch error:', error);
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
    const automation = await prisma.automation.create({
      data: {
        name: body.name,
        description: body.description,
        trigger: body.trigger,
        triggerConfig: body.triggerConfig,
        action: body.action,
        actionConfig: body.actionConfig,
        isActive: body.isActive ?? true,
      },
    });

    return NextResponse.json(automation, { status: 201 });
  } catch (error) {
    console.error('Automation create error:', error);
    return NextResponse.json({ error: 'Otomasyon oluşturulamadı' }, { status: 500 });
  }
}
