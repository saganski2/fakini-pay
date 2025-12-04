import { NextRequest, NextResponse } from 'next/server';
import type { WebhookTransactionEvent, WebhookSettlementEvent, WebhookMerchantEvent } from '@/types';

// Store webhooks in memory (in production, use a database)
const webhookEvents: Array<{
  id: string;
  type: 'transaction' | 'settlement' | 'merchant';
  data: WebhookTransactionEvent | WebhookSettlementEvent | WebhookMerchantEvent;
  timestamp: string;
}> = [];

// POST - Receber webhooks da OWN
export async function POST(request: NextRequest) {
  try {
    // Verify webhook auth token (optional)
    const authHeader = request.headers.get('Authorization');
    const expectedToken = process.env.WEBHOOK_AUTH_TOKEN;
    
    if (expectedToken && authHeader !== `Basic ${expectedToken}`) {
      console.warn('Webhook received with invalid token');
      // Still accept the webhook, but log the warning
    }

    const body = await request.json();
    
    // Detect webhook type based on payload
    let type: 'transaction' | 'settlement' | 'merchant';
    
    if ('tipoTransacao' in body) {
      type = 'transaction';
    } else if ('lancamentoId' in body || Array.isArray(body)) {
      type = 'settlement';
    } else if ('protocoloCore' in body) {
      type = 'merchant';
    } else {
      console.warn('Unknown webhook type:', body);
      return NextResponse.json({ received: true });
    }

    // Handle array of settlements
    if (Array.isArray(body)) {
      for (const item of body) {
        const event = {
          id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
          type: 'settlement' as const,
          data: item,
          timestamp: new Date().toISOString(),
        };
        webhookEvents.unshift(event);
      }
    } else {
      const event = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
        type,
        data: body,
        timestamp: new Date().toISOString(),
      };
      webhookEvents.unshift(event);
    }

    // Keep only last 1000 events
    if (webhookEvents.length > 1000) {
      webhookEvents.splice(1000);
    }

    console.log(`Webhook received: ${type}`, body);

    // Return 200 or 204 as required by OWN
    return new NextResponse(null, { status: 204 });
  } catch (error) {
    console.error('Webhook processing error:', error);
    // Still return success to prevent retries
    return new NextResponse(null, { status: 204 });
  }
}

// GET - Retrieve webhook events
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const type = searchParams.get('type');
  const limit = parseInt(searchParams.get('limit') || '50');

  let filteredEvents = [...webhookEvents];

  if (type && type !== 'all') {
    filteredEvents = filteredEvents.filter((e) => e.type === type);
  }

  return NextResponse.json({
    success: true,
    data: {
      events: filteredEvents.slice(0, limit),
      total: filteredEvents.length,
    },
  });
}

// DELETE - Clear webhook events
export async function DELETE() {
  webhookEvents.length = 0;
  return NextResponse.json({
    success: true,
    message: 'Eventos limpos com sucesso',
  });
}
