'use client';

import { useState, useEffect } from 'react';
import { DashboardLayout } from '@/components/layout';
import { Card, Button, Input, Spinner } from '@/components/ui';
import { StatsCard, TransactionsAreaChart, EquipmentBarChart, StatusPieChart, TopClientsList } from '@/components/dashboard';
import { 
  DollarSign, 
  CreditCard, 
  TrendingUp, 
  Users,
  RefreshCw,
  Calendar,
  AlertCircle
} from 'lucide-react';
import { formatCurrency } from '@/lib/utils';
import { 
  calculateDashboardMetrics, 
  groupTransactionsByDay, 
  groupTransactionsByEquipment,
  getTopClients 
} from '@/services/transactions';
import type { Transaction, DashboardMetrics } from '@/types';
import { toast } from 'react-hot-toast';

// Demo data for initial display
const generateDemoData = (): Transaction[] => {
  const transactions: Transaction[] = [];
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - 30);

  const statuses = ['VENDA CONFIRMADA', 'VENDA LIQUIDADA', 'VENDA ESTORNADA', 'VENDA PENDENTE'] as const;
  const brands = ['VISA', 'MASTERCARD', 'ELO', 'AMEX'];
  const modalities = ['CREDITO', 'DEBITO', 'CREDITO PARC 2 a 6', 'CREDITO PARC 7 A 12'];

  for (let i = 0; i < 100; i++) {
    const date = new Date(startDate);
    date.setDate(date.getDate() + Math.floor(Math.random() * 30));
    
    const valor = Math.random() * 5000 + 50;
    const mdr = valor * 0.035;

    transactions.push({
      cnpjCpfCliente: '12345678000190',
      cnpjCpfParceiro: `${10000000000000 + Math.floor(Math.random() * 90000000000000)}`,
      identificadorTransacao: `25010800186${String(i).padStart(7, '0')}`,
      data: date.toISOString(),
      numeroSerieEquipamento: `POS${String(Math.floor(Math.random() * 10) + 1).padStart(4, '0')}`,
      valor,
      quantidadeParcelas: Math.floor(Math.random() * 12) + 1,
      mdr,
      valorAntecipacaoTotal: valor - mdr,
      taxaAntecipacaoTotal: 0,
      statusTransacao: statuses[Math.floor(Math.random() * 4)],
      bandeira: brands[Math.floor(Math.random() * 4)],
      modalidade: modalities[Math.floor(Math.random() * 4)],
      codigoAutorizacao: String(Math.floor(Math.random() * 1000000)),
      numeroCartao: `52343107****${String(Math.floor(Math.random() * 10000)).padStart(4, '0')}`,
      parcelas: [],
    });
  }

  return transactions;
};

export default function DashboardPage() {
  const [isLoading, setIsLoading] = useState(true);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);
  const [dateRange, setDateRange] = useState({
    startDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    endDate: new Date().toISOString().split('T')[0],
  });
  const [cnpjCliente, setCnpjCliente] = useState('');

  useEffect(() => {
    // Load demo data initially
    const demoData = generateDemoData();
    setTransactions(demoData);
    setMetrics(calculateDashboardMetrics(demoData));
    setIsLoading(false);
  }, []);

  const handleRefresh = async () => {
    if (!cnpjCliente) {
      toast.error('Informe o CNPJ do cliente para buscar dados reais');
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch('/api/own/transactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          cnpjCliente,
          dataInicial: `${dateRange.startDate} 00:00`,
          dataFinal: `${dateRange.endDate} 23:59`,
        }),
      });

      const result = await response.json();

      if (result.success) {
        setTransactions(result.data.transactions);
        setMetrics(result.data.metrics);
        toast.success(`${result.data.count} transações carregadas`);
      } else {
        throw new Error(result.error);
      }
    } catch (error: any) {
      toast.error(error.message || 'Erro ao carregar transações');
    } finally {
      setIsLoading(false);
    }
  };

  const dailyData = groupTransactionsByDay(transactions);
  const equipmentData = groupTransactionsByEquipment(transactions);
  const topClients = getTopClients(transactions, 10);

  // Status data for pie chart
  const statusCounts: Record<string, number> = {};
  transactions.forEach((tx) => {
    statusCounts[tx.statusTransacao] = (statusCounts[tx.statusTransacao] || 0) + 1;
  });
  const statusData = Object.entries(statusCounts).map(([name, value]) => ({ name, value, color: '' }));

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header with filters */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-white">Dashboard</h1>
            <p className="text-gray-400">Visão geral das transações e métricas</p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Input
              placeholder="CNPJ Cliente"
              value={cnpjCliente}
              onChange={(e) => setCnpjCliente(e.target.value)}
              className="w-48"
            />
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-gray-500" />
              <input
                type="date"
                value={dateRange.startDate}
                onChange={(e) => setDateRange((prev) => ({ ...prev, startDate: e.target.value }))}
                className="bg-fakini-card border border-fakini-border rounded-lg px-3 py-2 text-sm text-white"
              />
              <span className="text-gray-500">até</span>
              <input
                type="date"
                value={dateRange.endDate}
                onChange={(e) => setDateRange((prev) => ({ ...prev, endDate: e.target.value }))}
                className="bg-fakini-card border border-fakini-border rounded-lg px-3 py-2 text-sm text-white"
              />
            </div>
            <Button onClick={handleRefresh} isLoading={isLoading}>
              <RefreshCw className="h-4 w-4 mr-2" />
              Atualizar
            </Button>
          </div>
        </div>

        {/* Alert for demo mode */}
        {!cnpjCliente && (
          <div className="flex items-center gap-3 p-4 rounded-lg bg-yellow-500/10 border border-yellow-500/20">
            <AlertCircle className="h-5 w-5 text-yellow-400 flex-shrink-0" />
            <p className="text-sm text-yellow-400">
              Modo demonstração ativo. Configure as variáveis de ambiente e informe o CNPJ do cliente para dados reais da API OWN.
            </p>
          </div>
        )}

        {/* Stats Cards */}
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Spinner size="lg" />
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <StatsCard
                title="Volume Total"
                value={formatCurrency(metrics?.totalValue || 0)}
                icon={<DollarSign className="h-6 w-6" />}
                variant="success"
                trend={{ value: 12.5, label: 'vs período anterior' }}
              />
              <StatsCard
                title="Total de Transações"
                value={String(metrics?.totalTransactions || 0)}
                icon={<CreditCard className="h-6 w-6" />}
                variant="info"
              />
              <StatsCard
                title="Ticket Médio"
                value={formatCurrency(metrics?.averageTicket || 0)}
                icon={<TrendingUp className="h-6 w-6" />}
                variant="default"
              />
              <StatsCard
                title="Total MDR"
                value={formatCurrency(metrics?.totalMdr || 0)}
                icon={<Users className="h-6 w-6" />}
                variant="warning"
              />
            </div>

            {/* Charts Row */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <TransactionsAreaChart data={dailyData} title="Volume Diário" />
              <StatusPieChart data={statusData} title="Status das Transações" />
            </div>

            {/* Second Row */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <EquipmentBarChart data={equipmentData} title="Volume por Equipamento" />
              <TopClientsList clients={topClients} title="Top 10 Clientes" />
            </div>

            {/* Recent Transactions Table */}
            <Card variant="glow">
              <div className="p-6">
                <h3 className="text-lg font-semibold text-white mb-4">Transações Recentes</h3>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-fakini-border">
                        <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">ID</th>
                        <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">Data</th>
                        <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">Valor</th>
                        <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">Bandeira</th>
                        <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">Modalidade</th>
                        <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {transactions.slice(0, 10).map((tx) => (
                        <tr key={tx.identificadorTransacao} className="border-b border-fakini-border/50 hover:bg-fakini-card/50">
                          <td className="py-3 px-4 text-sm text-white font-mono">
                            {tx.identificadorTransacao.slice(-8)}
                          </td>
                          <td className="py-3 px-4 text-sm text-gray-300">
                            {new Date(tx.data).toLocaleDateString('pt-BR')}
                          </td>
                          <td className="py-3 px-4 text-sm text-white font-medium">
                            {formatCurrency(tx.valor)}
                          </td>
                          <td className="py-3 px-4 text-sm text-gray-300">{tx.bandeira}</td>
                          <td className="py-3 px-4 text-sm text-gray-300">{tx.modalidade}</td>
                          <td className="py-3 px-4">
                            <span className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${
                              tx.statusTransacao === 'VENDA CONFIRMADA' || tx.statusTransacao === 'VENDA LIQUIDADA'
                                ? 'bg-green-500/20 text-green-400'
                                : tx.statusTransacao === 'VENDA ESTORNADA'
                                ? 'bg-red-500/20 text-red-400'
                                : 'bg-yellow-500/20 text-yellow-400'
                            }`}>
                              {tx.statusTransacao}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </Card>
          </>
        )}
      </div>
    </DashboardLayout>
  );
}
