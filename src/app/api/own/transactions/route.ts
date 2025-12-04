import { NextRequest, NextResponse } from 'next/server';
import { fetchTransactions, calculateDashboardMetrics } from '@/services/transactions';
import type { TransactionRequest } from '@/types';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Validate required fields
    if (!body.cnpjCliente || !body.dataInicial || !body.dataFinal) {
      return NextResponse.json(
        { error: 'cnpjCliente, dataInicial e dataFinal são obrigatórios' },
        { status: 400 }
      );
    }

    const params: TransactionRequest = {
      cnpjCliente: body.cnpjCliente,
      docParceiro: body.docParceiro || null,
      identificadorTransacao: body.identificadorTransacao || null,
      statusTransacao: body.statusTransacao || null,
      dataInicial: body.dataInicial,
      dataFinal: body.dataFinal,
    };

    const transactions = await fetchTransactions(params);
    const metrics = calculateDashboardMetrics(transactions);

    return NextResponse.json({
      success: true,
      data: {
        transactions,
        metrics,
        count: transactions.length,
      },
    });
  } catch (error: any) {
    console.error('Transactions API error:', error);
    return NextResponse.json(
      { 
        success: false,
        error: error.message || 'Erro ao buscar transações' 
      },
      { status: 500 }
    );
  }
}
