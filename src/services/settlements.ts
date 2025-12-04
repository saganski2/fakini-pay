import { getOwnApiClient } from './ownAuth';
import type { Settlement } from '@/types';
import { groupBy, sumBy } from '@/lib/utils';

interface FetchSettlementsParams {
  dataPagamentoReal: string; // Format: YYYY-MM-DD
  cnpjCliente: string;
}

/**
 * Consultar liquidações
 */
export async function fetchSettlements(params: FetchSettlementsParams): Promise<Settlement[]> {
  const client = await getOwnApiClient();
  
  const response = await client.get<Settlement[]>(
    '/agilli/parceiro/v2/consultaLiquidacoes',
    {
      params: {
        dataPagamentoReal: params.dataPagamentoReal,
        cnpjCliente: params.cnpjCliente,
      },
    }
  );

  return response.data;
}

/**
 * Buscar liquidações por período
 */
export async function fetchSettlementsByDateRange(
  cnpjCliente: string,
  startDate: string,
  endDate: string
): Promise<Settlement[]> {
  const allSettlements: Settlement[] = [];
  
  // Generate date range
  const start = new Date(startDate);
  const end = new Date(endDate);
  
  for (let date = new Date(start); date <= end; date.setDate(date.getDate() + 1)) {
    const dateStr = date.toISOString().split('T')[0];
    try {
      const settlements = await fetchSettlements({
        dataPagamentoReal: dateStr,
        cnpjCliente,
      });
      allSettlements.push(...settlements);
    } catch (error) {
      // Continue with next date if one fails
      console.warn(`Failed to fetch settlements for ${dateStr}:`, error);
    }
  }

  return allSettlements;
}

/**
 * Calcular resumo de liquidações
 */
export function calculateSettlementSummary(settlements: Settlement[]) {
  const totalValue = sumBy(settlements, 'valor');
  const totalCount = settlements.length;
  const anticipated = settlements.filter((s) => s.antecipada === 'S');
  const notAnticipated = settlements.filter((s) => s.antecipada === 'N');

  return {
    totalValue,
    totalCount,
    anticipatedCount: anticipated.length,
    anticipatedValue: sumBy(anticipated, 'valor'),
    regularCount: notAnticipated.length,
    regularValue: sumBy(notAnticipated, 'valor'),
  };
}

/**
 * Agrupar liquidações por cliente
 */
export function groupSettlementsByClient(settlements: Settlement[]) {
  const grouped = groupBy(settlements, (s) => s.docParceiro);

  return Object.entries(grouped).map(([docParceiro, items]) => ({
    docParceiro,
    totalValue: sumBy(items, 'valor'),
    count: items.length,
    items,
  }));
}

/**
 * Agrupar liquidações por bandeira
 */
export function groupSettlementsByBrand(settlements: Settlement[]) {
  const grouped = groupBy(settlements, (s) => s.bandeira);

  return Object.entries(grouped).map(([bandeira, items]) => ({
    bandeira,
    totalValue: sumBy(items, 'valor'),
    count: items.length,
  })).sort((a, b) => b.totalValue - a.totalValue);
}

/**
 * Agrupar liquidações por modalidade
 */
export function groupSettlementsByModality(settlements: Settlement[]) {
  const grouped = groupBy(settlements, (s) => s.modalidade);

  return Object.entries(grouped).map(([modalidade, items]) => ({
    modalidade,
    totalValue: sumBy(items, 'valor'),
    count: items.length,
  })).sort((a, b) => b.totalValue - a.totalValue);
}

/**
 * Filtrar liquidações antecipadas
 */
export function filterAnticipatedSettlements(
  settlements: Settlement[],
  anticipated: boolean
): Settlement[] {
  return settlements.filter((s) => (s.antecipada === 'S') === anticipated);
}

/**
 * Obter transações únicas das liquidações
 */
export function getUniqueTransactionsFromSettlements(settlements: Settlement[]): string[] {
  const transactions = new Set(settlements.map((s) => s.identificadorTransacao.toString()));
  return Array.from(transactions);
}
