'use client';

import { useState } from 'react';
import { DashboardLayout } from '@/components/layout';
import { Card, Button, Input, Badge, Spinner } from '@/components/ui';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui';
import { StatsCard } from '@/components/dashboard';
import { Search, Download, Wallet, TrendingUp, Calendar, DollarSign, Clock } from 'lucide-react';
import { formatCurrency, formatDocument, formatDate } from '@/lib/utils';
import type { Settlement } from '@/types';
import { toast } from 'react-hot-toast';

interface SettlementSummary {
  totalValue: number;
  anticipatedValue: number;
  regularValue: number;
  totalCount: number;
  anticipatedCount: number;
}

export default function LiquidacoesPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [settlements, setSettlements] = useState<Settlement[]>([]);
  const [summary, setSummary] = useState<SettlementSummary | null>(null);
  
  // Filters
  const [cnpjCliente, setCnpjCliente] = useState('');
  const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0]);
  const [endDate, setEndDate] = useState(new Date().toISOString().split('T')[0]);

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 20;

  const fetchSettlements = async () => {
    if (!cnpjCliente) {
      toast.error('Informe o CNPJ do cliente');
      return;
    }

    setIsLoading(true);
    const allSettlements: Settlement[] = [];

    try {
      // Fetch for each day in the range
      const start = new Date(startDate);
      const end = new Date(endDate);
      
      for (let date = start; date <= end; date.setDate(date.getDate() + 1)) {
        const dateStr = date.toISOString().split('T')[0];
        
        const response = await fetch(
          `/api/own/settlements?dataPagamentoReal=${dateStr}&cnpjCliente=${cnpjCliente}`
        );

        const result = await response.json();

        if (result.success && result.data.settlements) {
          allSettlements.push(...result.data.settlements);
        }
      }

      setSettlements(allSettlements);

      // Calculate summary
      const summary: SettlementSummary = {
        totalValue: allSettlements.reduce((sum, s) => sum + s.valorBrutoTransacao, 0),
        anticipatedValue: allSettlements
          .filter((s) => s.flagAntecipado === 'S')
          .reduce((sum, s) => sum + s.valorBrutoTransacao, 0),
        regularValue: allSettlements
          .filter((s) => s.flagAntecipado !== 'S')
          .reduce((sum, s) => sum + s.valorBrutoTransacao, 0),
        totalCount: allSettlements.length,
        anticipatedCount: allSettlements.filter((s) => s.flagAntecipado === 'S').length,
      };
      setSummary(summary);

      toast.success(`${allSettlements.length} liquidações encontradas`);
    } catch (error: any) {
      toast.error(error.message || 'Erro ao buscar liquidações');
    } finally {
      setIsLoading(false);
    }
  };

  // Pagination
  const totalPages = Math.ceil(settlements.length / itemsPerPage);
  const paginatedSettlements = settlements.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const exportToCSV = () => {
    const headers = ['ID Lancamento', 'Data Pagamento', 'CNPJ Parceiro', 'Valor Bruto', 'Valor Líquido', 'MDR', 'Antecipado', 'Bandeira'];
    const rows = settlements.map((s) => [
      s.lancamentoId,
      s.dataPagamentoReal,
      s.cnpjCpfParceiro,
      s.valorBrutoTransacao.toFixed(2),
      s.valorLiquidoTransacao.toFixed(2),
      s.valorMDR.toFixed(2),
      s.flagAntecipado === 'S' ? 'Sim' : 'Não',
      s.bandeira,
    ]);

    const csv = [headers, ...rows].map((row) => row.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `liquidacoes_${startDate}_${endDate}.csv`;
    a.click();
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-white">Liquidações</h1>
            <p className="text-gray-400">Consulte os pagamentos realizados aos estabelecimentos</p>
          </div>
          <Button onClick={exportToCSV} variant="secondary" disabled={settlements.length === 0}>
            <Download className="h-4 w-4 mr-2" />
            Exportar CSV
          </Button>
        </div>

        {/* Filters */}
        <Card variant="default" padding="md">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Input
              label="CNPJ Cliente"
              placeholder="00.000.000/0000-00"
              value={cnpjCliente}
              onChange={(e) => setCnpjCliente(e.target.value)}
            />
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1.5">Data Inicial</label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full bg-fakini-dark/50 border border-fakini-border rounded-lg px-4 py-2.5 text-white"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1.5">Data Final</label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full bg-fakini-dark/50 border border-fakini-border rounded-lg px-4 py-2.5 text-white"
              />
            </div>
            <div className="flex items-end">
              <Button onClick={fetchSettlements} isLoading={isLoading} className="w-full">
                <Search className="h-4 w-4 mr-2" />
                Buscar Liquidações
              </Button>
            </div>
          </div>
        </Card>

        {/* Summary Cards */}
        {summary && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatsCard
              title="Total Liquidado"
              value={formatCurrency(summary.totalValue)}
              icon={<Wallet className="h-6 w-6" />}
              variant="success"
            />
            <StatsCard
              title="Antecipações"
              value={formatCurrency(summary.anticipatedValue)}
              icon={<Clock className="h-6 w-6" />}
              variant="info"
            />
            <StatsCard
              title="Liquidações Regulares"
              value={formatCurrency(summary.regularValue)}
              icon={<DollarSign className="h-6 w-6" />}
              variant="default"
            />
            <StatsCard
              title="Total de Registros"
              value={String(summary.totalCount)}
              icon={<TrendingUp className="h-6 w-6" />}
              variant="warning"
            />
          </div>
        )}

        {/* Settlements Table */}
        <Card variant="default" padding="none">
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Spinner size="lg" />
            </div>
          ) : settlements.length === 0 ? (
            <div className="text-center py-12">
              <Wallet className="h-12 w-12 text-gray-600 mx-auto mb-4" />
              <p className="text-gray-400">Nenhuma liquidação encontrada</p>
              <p className="text-sm text-gray-500 mt-2">
                Configure os filtros e clique em "Buscar Liquidações"
              </p>
            </div>
          ) : (
            <>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>ID</TableHead>
                    <TableHead>Data Pgto</TableHead>
                    <TableHead>Parceiro</TableHead>
                    <TableHead>Valor Bruto</TableHead>
                    <TableHead>MDR</TableHead>
                    <TableHead>Valor Líquido</TableHead>
                    <TableHead>Bandeira</TableHead>
                    <TableHead>Antecipado</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {paginatedSettlements.map((settlement, idx) => (
                    <TableRow key={`${settlement.lancamentoId}-${idx}`}>
                      <TableCell className="font-mono text-sm">
                        {settlement.lancamentoId}
                      </TableCell>
                      <TableCell>
                        {new Date(settlement.dataPagamentoReal).toLocaleDateString('pt-BR')}
                      </TableCell>
                      <TableCell>{formatDocument(settlement.cnpjCpfParceiro)}</TableCell>
                      <TableCell className="font-medium">
                        {formatCurrency(settlement.valorBrutoTransacao)}
                      </TableCell>
                      <TableCell className="text-red-400">
                        -{formatCurrency(settlement.valorMDR)}
                      </TableCell>
                      <TableCell className="font-medium text-green-400">
                        {formatCurrency(settlement.valorLiquidoTransacao)}
                      </TableCell>
                      <TableCell>{settlement.bandeira}</TableCell>
                      <TableCell>
                        <Badge variant={settlement.flagAntecipado === 'S' ? 'info' : 'default'}>
                          {settlement.flagAntecipado === 'S' ? 'Sim' : 'Não'}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex items-center justify-between px-4 py-3 border-t border-fakini-border">
                  <p className="text-sm text-gray-400">
                    Página {currentPage} de {totalPages}
                  </p>
                  <div className="flex gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                      disabled={currentPage === 1}
                    >
                      Anterior
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                      disabled={currentPage === totalPages}
                    >
                      Próxima
                    </Button>
                  </div>
                </div>
              )}
            </>
          )}
        </Card>
      </div>
    </DashboardLayout>
  );
}
