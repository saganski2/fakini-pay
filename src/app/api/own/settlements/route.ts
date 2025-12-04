import { NextRequest, NextResponse } from 'next/server';
import { fetchSettlements, calculateSettlementSummary } from '@/services/settlements';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const dataPagamentoReal = searchParams.get('dataPagamentoReal');
    const cnpjCliente = searchParams.get('cnpjCliente');

    if (!dataPagamentoReal || !cnpjCliente) {
      return NextResponse.json(
        { error: 'dataPagamentoReal e cnpjCliente são obrigatórios' },
        { status: 400 }
      );
    }

    const settlements = await fetchSettlements({
      dataPagamentoReal,
      cnpjCliente,
    });

    const summary = calculateSettlementSummary(settlements);

    return NextResponse.json({
      success: true,
      data: {
        settlements,
        summary,
        count: settlements.length,
      },
    });
  } catch (error: any) {
    console.error('Settlements API error:', error);
    return NextResponse.json(
      { 
        success: false,
        error: error.message || 'Erro ao buscar liquidações' 
      },
      { status: 500 }
    );
  }
}
