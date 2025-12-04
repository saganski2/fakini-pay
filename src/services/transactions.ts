import { getOwnApiClient } from './ownAuth';
import type { Transaction, TransactionRequest, DashboardMetrics, DailyTransactionData, EquipmentVolumeData, TopClientData } from '@/types';
import { groupBy, sumBy } from '@/lib/utils';

/**
 * Buscar transações gerais
 */
export async function fetchTransactions(params: TransactionRequest): Promise<Transaction[]> {
  const client = await getOwnApiClient();
  
  const response = await client.post<Transaction[]>(
    '/agilli/transacoes/v2/buscaTransacoesGerais',
    params
  );

  return response.data;
}

/**
 * Buscar transação por identificador
 */
export async function fetchTransactionById(
  cnpjCliente: string,
  identificadorTransacao: string,
  dataInicial: string,
  dataFinal: string
): Promise<Transaction | null> {
  const transactions = await fetchTransactions({
    cnpjCliente,
    identificadorTransacao,
    dataInicial,
    dataFinal,
  });

  return transactions.length > 0 ? transactions[0] : null;
}

/**
 * Calcular métricas do dashboard
 */
export function calculateDashboardMetrics(transactions: Transaction[]): DashboardMetrics {
  const metrics: DashboardMetrics = {
    totalTransactions: transactions.length,
    totalValue: 0,
    totalMdr: 0,
    totalNetValue: 0,
    averageTicket: 0,
    confirmedTransactions: 0,
    reversedTransactions: 0,
    settledTransactions: 0,
    pendingTransactions: 0,
  };

  for (const tx of transactions) {
    metrics.totalValue += tx.valor;
    metrics.totalMdr += tx.mdr;
    metrics.totalNetValue += tx.valorAntecipacaoTotal || (tx.valor - tx.mdr);

    switch (tx.statusTransacao) {
      case 'VENDA CONFIRMADA':
        metrics.confirmedTransactions++;
        break;
      case 'VENDA ESTORNADA':
      case 'VENDA CANCELADA':
        metrics.reversedTransactions++;
        break;
      case 'VENDA LIQUIDADA':
      case 'VENDA LIQUIDADA PARCIALMENTE':
        metrics.settledTransactions++;
        break;
      case 'VENDA PENDENTE':
        metrics.pendingTransactions++;
        break;
    }
  }

  // Calcular ticket médio
  metrics.averageTicket = metrics.totalTransactions > 0 
    ? metrics.totalValue / metrics.totalTransactions 
    : 0;

  return metrics;
}

/**
 * Agrupar transações por dia
 */
export function groupTransactionsByDay(transactions: Transaction[]): DailyTransactionData[] {
  const grouped = groupBy(transactions, (tx) => {
    const date = new Date(tx.data);
    return date.toISOString().split('T')[0];
  });

  return Object.entries(grouped)
    .map(([date, txs]) => ({
      date,
      value: sumBy(txs, 'valor'),
      count: txs.length,
    }))
    .sort((a, b) => a.date.localeCompare(b.date));
}

/**
 * Agrupar transações por equipamento
 */
export function groupTransactionsByEquipment(transactions: Transaction[]): EquipmentVolumeData[] {
  const grouped = groupBy(transactions, (tx) => tx.numeroSerieEquipamento);

  return Object.entries(grouped)
    .map(([equipmentSerial, txs]) => ({
      equipmentSerial,
      value: sumBy(txs, 'valor'),
      count: txs.length,
    }))
    .sort((a, b) => b.value - a.value);
}

/**
 * Top clientes por volume
 */
export function getTopClients(transactions: Transaction[], limit = 10): TopClientData[] {
  const grouped = groupBy(transactions, (tx) => tx.cnpjCpfParceiro);

  return Object.entries(grouped)
    .map(([document, txs]) => ({
      document,
      value: sumBy(txs, 'valor'),
      count: txs.length,
    }))
    .sort((a, b) => b.value - a.value)
    .slice(0, limit);
}

/**
 * Filtrar transações por status
 */
export function filterTransactionsByStatus(
  transactions: Transaction[],
  status: string[]
): Transaction[] {
  if (status.length === 0) return transactions;
  return transactions.filter((tx) => status.includes(tx.statusTransacao));
}

/**
 * Filtrar transações por bandeira
 */
export function filterTransactionsByBrand(
  transactions: Transaction[],
  brands: string[]
): Transaction[] {
  if (brands.length === 0) return transactions;
  return transactions.filter((tx) => brands.includes(tx.bandeira));
}

/**
 * Obter lista única de bandeiras
 */
export function getUniqueBrands(transactions: Transaction[]): string[] {
  const brands = new Set(transactions.map((tx) => tx.bandeira));
  return Array.from(brands).sort();
}

/**
 * Obter lista única de modalidades
 */
export function getUniqueModalities(transactions: Transaction[]): string[] {
  const modalities = new Set(transactions.map((tx) => tx.modalidade));
  return Array.from(modalities).sort();
}

/**
 * Calcular estatísticas de transações
 */
export function calculateTransactionStats(transactions: Transaction[]) {
  if (transactions.length === 0) {
    return {
      avgValue: 0,
      maxValue: 0,
      minValue: 0,
      avgMdr: 0,
      avgInstallments: 0,
    };
  }

  const values = transactions.map((tx) => tx.valor);
  const mdrRates = transactions.map((tx) => (tx.mdr / tx.valor) * 100);
  const installments = transactions.map((tx) => tx.quantidadeParcelas);

  return {
    avgValue: values.reduce((a, b) => a + b, 0) / values.length,
    maxValue: Math.max(...values),
    minValue: Math.min(...values),
    avgMdr: mdrRates.reduce((a, b) => a + b, 0) / mdrRates.length,
    avgInstallments: installments.reduce((a, b) => a + b, 0) / installments.length,
  };
}
