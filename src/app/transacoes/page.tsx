'use client';

import { useState, useEffect } from 'react';
import { DashboardLayout } from '@/components/layout';
import { Card, Button, Input, Select, Badge, Spinner } from '@/components/ui';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui';
import { Search, Download, Filter, Eye, RefreshCw, Calendar } from 'lucide-react';
import { formatCurrency, formatDocument, formatDate } from '@/lib/utils';
import type { Transaction } from '@/types';
import { toast } from 'react-hot-toast';

const statusOptions = [
  { value: '', label: 'Todos os Status' },
  { value: 'VENDA CONFIRMADA', label: 'Confirmada' },
  { value: 'VENDA LIQUIDADA', label: 'Liquidada' },
  { value: 'VENDA LIQUIDADA PARCIALMENTE', label: 'Liquidada Parcialmente' },
  { value: 'VENDA PENDENTE', label: 'Pendente' },
  { value: 'VENDA ESTORNADA', label: 'Estornada' },
  { value: 'VENDA CANCELADA', label: 'Cancelada' },
];

const brandOptions = [
  { value: '', label: 'Todas as Bandeiras' },
  { value: 'VISA', label: 'Visa' },
  { value: 'MASTERCARD', label: 'Mastercard' },
  { value: 'ELO', label: 'Elo' },
  { value: 'AMEX', label: 'American Express' },
  { value: 'HIPERCARD', label: 'Hipercard' },
];

const getStatusBadge = (status: string) => {
  const variants: Record<string, 'success' | 'warning' | 'danger' | 'info' | 'default'> = {
    'VENDA CONFIRMADA': 'success',
    'VENDA LIQUIDADA': 'success',
    'VENDA LIQUIDADA PARCIALMENTE': 'info',
    'VENDA PENDENTE': 'warning',
    'VENDA ESTORNADA': 'danger',
    'VENDA CANCELADA': 'danger',
  };
  return variants[status] || 'default';
};

export default function TransacoesPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [filteredTransactions, setFilteredTransactions] = useState<Transaction[]>([]);
  const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null);
  
  // Filters
  const [cnpjCliente, setCnpjCliente] = useState('');
  const [docParceiro, setDocParceiro] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [brandFilter, setBrandFilter] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [dateRange, setDateRange] = useState({
    startDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    endDate: new Date().toISOString().split('T')[0],
  });

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 20;

  const fetchTransactions = async () => {
    if (!cnpjCliente) {
      toast.error('Informe o CNPJ do cliente');
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch('/api/own/transactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          cnpjCliente,
          docParceiro: docParceiro || null,
          statusTransacao: statusFilter || null,
          dataInicial: `${dateRange.startDate} 00:00`,
          dataFinal: `${dateRange.endDate} 23:59`,
        }),
      });

      const result = await response.json();

      if (result.success) {
        setTransactions(result.data.transactions);
        setFilteredTransactions(result.data.transactions);
        toast.success(`${result.data.count} transações encontradas`);
      } else {
        throw new Error(result.error);
      }
    } catch (error: any) {
      toast.error(error.message || 'Erro ao buscar transações');
    } finally {
      setIsLoading(false);
    }
  };

  // Apply local filters
  useEffect(() => {
    let filtered = [...transactions];

    if (brandFilter) {
      filtered = filtered.filter((tx) => tx.bandeira === brandFilter);
    }

    if (searchTerm) {
      const search = searchTerm.toLowerCase();
      filtered = filtered.filter(
        (tx) =>
          tx.identificadorTransacao.toLowerCase().includes(search) ||
          tx.cnpjCpfParceiro.includes(search) ||
          tx.numeroCartao?.includes(search)
      );
    }

    setFilteredTransactions(filtered);
    setCurrentPage(1);
  }, [transactions, brandFilter, searchTerm]);

  // Pagination
  const totalPages = Math.ceil(filteredTransactions.length / itemsPerPage);
  const paginatedTransactions = filteredTransactions.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const exportToCSV = () => {
    const headers = ['ID', 'Data', 'CNPJ Parceiro', 'Valor', 'Bandeira', 'Modalidade', 'Status', 'MDR'];
    const rows = filteredTransactions.map((tx) => [
      tx.identificadorTransacao,
      formatDate(tx.data),
      tx.cnpjCpfParceiro,
      tx.valor.toFixed(2),
      tx.bandeira,
      tx.modalidade,
      tx.statusTransacao,
      tx.mdr.toFixed(2),
    ]);

    const csv = [headers, ...rows].map((row) => row.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `transacoes_${dateRange.startDate}_${dateRange.endDate}.csv`;
    a.click();
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-white">Transações</h1>
            <p className="text-gray-400">Consulte e gerencie todas as transações</p>
          </div>
          <Button onClick={exportToCSV} variant="secondary" disabled={filteredTransactions.length === 0}>
            <Download className="h-4 w-4 mr-2" />
            Exportar CSV
          </Button>
        </div>

        {/* Filters Card */}
        <Card variant="default" padding="md">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Input
              label="CNPJ Cliente"
              placeholder="00.000.000/0000-00"
              value={cnpjCliente}
              onChange={(e) => setCnpjCliente(e.target.value)}
            />
            <Input
              label="Doc. Parceiro"
              placeholder="CPF ou CNPJ"
              value={docParceiro}
              onChange={(e) => setDocParceiro(e.target.value)}
            />
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1.5">Data Inicial</label>
              <input
                type="date"
                value={dateRange.startDate}
                onChange={(e) => setDateRange((prev) => ({ ...prev, startDate: e.target.value }))}
                className="w-full bg-fakini-dark/50 border border-fakini-border rounded-lg px-4 py-2.5 text-white"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1.5">Data Final</label>
              <input
                type="date"
                value={dateRange.endDate}
                onChange={(e) => setDateRange((prev) => ({ ...prev, endDate: e.target.value }))}
                className="w-full bg-fakini-dark/50 border border-fakini-border rounded-lg px-4 py-2.5 text-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
            <Select
              label="Status"
              options={statusOptions}
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            />
            <Select
              label="Bandeira"
              options={brandOptions}
              value={brandFilter}
              onChange={(e) => setBrandFilter(e.target.value)}
            />
            <div className="flex items-end">
              <Button onClick={fetchTransactions} isLoading={isLoading} className="w-full">
                <Search className="h-4 w-4 mr-2" />
                Buscar Transações
              </Button>
            </div>
          </div>
        </Card>

        {/* Search and Results */}
        <div className="flex items-center justify-between">
          <Input
            placeholder="Buscar por ID, documento ou cartão..."
            leftIcon={<Search className="h-4 w-4" />}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-80"
          />
          <p className="text-sm text-gray-400">
            {filteredTransactions.length} transações encontradas
          </p>
        </div>

        {/* Transactions Table */}
        <Card variant="default" padding="none">
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Spinner size="lg" />
            </div>
          ) : filteredTransactions.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-400">Nenhuma transação encontrada</p>
              <p className="text-sm text-gray-500 mt-2">
                Configure os filtros e clique em "Buscar Transações"
              </p>
            </div>
          ) : (
            <>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>ID</TableHead>
                    <TableHead>Data</TableHead>
                    <TableHead>Parceiro</TableHead>
                    <TableHead>Valor</TableHead>
                    <TableHead>Bandeira</TableHead>
                    <TableHead>Modalidade</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Ações</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {paginatedTransactions.map((tx) => (
                    <TableRow key={tx.identificadorTransacao}>
                      <TableCell className="font-mono text-sm">
                        {tx.identificadorTransacao.slice(-10)}
                      </TableCell>
                      <TableCell>{formatDate(tx.data)}</TableCell>
                      <TableCell>{formatDocument(tx.cnpjCpfParceiro)}</TableCell>
                      <TableCell className="font-medium">{formatCurrency(tx.valor)}</TableCell>
                      <TableCell>{tx.bandeira}</TableCell>
                      <TableCell className="text-sm">{tx.modalidade}</TableCell>
                      <TableCell>
                        <Badge variant={getStatusBadge(tx.statusTransacao)} size="sm">
                          {tx.statusTransacao.replace('VENDA ', '')}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setSelectedTransaction(tx)}
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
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

        {/* Transaction Detail Modal */}
        {selectedTransaction && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm">
            <Card variant="glow" className="w-full max-w-2xl max-h-[80vh] overflow-y-auto mx-4">
              <div className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-xl font-semibold text-white">Detalhes da Transação</h3>
                  <Button variant="ghost" onClick={() => setSelectedTransaction(null)}>
                    ✕
                  </Button>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-400">ID da Transação</p>
                    <p className="text-white font-mono">{selectedTransaction.identificadorTransacao}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-400">Data/Hora</p>
                    <p className="text-white">{formatDate(selectedTransaction.data, 'datetime')}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-400">Valor</p>
                    <p className="text-white text-xl font-bold">{formatCurrency(selectedTransaction.valor)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-400">MDR</p>
                    <p className="text-white">{formatCurrency(selectedTransaction.mdr)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-400">CNPJ Parceiro</p>
                    <p className="text-white">{formatDocument(selectedTransaction.cnpjCpfParceiro)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-400">Equipamento</p>
                    <p className="text-white font-mono">{selectedTransaction.numeroSerieEquipamento}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-400">Bandeira</p>
                    <p className="text-white">{selectedTransaction.bandeira}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-400">Modalidade</p>
                    <p className="text-white">{selectedTransaction.modalidade}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-400">Parcelas</p>
                    <p className="text-white">{selectedTransaction.quantidadeParcelas}x</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-400">Cartão</p>
                    <p className="text-white font-mono">{selectedTransaction.numeroCartao}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-400">Código Autorização</p>
                    <p className="text-white font-mono">{selectedTransaction.codigoAutorizacao}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-400">Status</p>
                    <Badge variant={getStatusBadge(selectedTransaction.statusTransacao)}>
                      {selectedTransaction.statusTransacao}
                    </Badge>
                  </div>
                </div>

                {/* Parcelas */}
                {selectedTransaction.parcelas && selectedTransaction.parcelas.length > 0 && (
                  <div className="mt-6">
                    <h4 className="text-lg font-semibold text-white mb-3">Parcelas</h4>
                    <div className="space-y-2">
                      {selectedTransaction.parcelas.map((parcela, idx) => (
                        <div key={idx} className="flex justify-between p-3 bg-fakini-dark rounded-lg">
                          <span className="text-gray-400">Parcela {parcela.numeroParcela}</span>
                          <span className="text-white font-medium">{formatCurrency(parcela.valorParcela)}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </Card>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
