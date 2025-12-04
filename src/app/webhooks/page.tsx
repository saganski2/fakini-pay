'use client';

import { useState, useEffect } from 'react';
import { DashboardLayout } from '@/components/layout';
import { Card, CardHeader, CardTitle, CardContent, Button, Badge, Spinner } from '@/components/ui';
import { Webhook, RefreshCw, Trash2, Bell, CreditCard, Wallet, UserPlus, Copy, Check } from 'lucide-react';
import { formatDate, formatCurrency } from '@/lib/utils';
import { toast } from 'react-hot-toast';

interface WebhookEvent {
  id: string;
  type: 'transaction' | 'settlement' | 'merchant';
  data: any;
  timestamp: string;
}

const eventTypeConfig = {
  transaction: {
    label: 'Transação',
    icon: CreditCard,
    color: 'info',
  },
  settlement: {
    label: 'Liquidação',
    icon: Wallet,
    color: 'success',
  },
  merchant: {
    label: 'Cadastro',
    icon: UserPlus,
    color: 'warning',
  },
} as const;

export default function WebhooksPage() {
  const [isLoading, setIsLoading] = useState(true);
  const [events, setEvents] = useState<WebhookEvent[]>([]);
  const [filter, setFilter] = useState<'all' | 'transaction' | 'settlement' | 'merchant'>('all');
  const [selectedEvent, setSelectedEvent] = useState<WebhookEvent | null>(null);
  const [copied, setCopied] = useState(false);

  const webhookUrl = typeof window !== 'undefined' 
    ? `${window.location.origin}/api/webhooks`
    : '/api/webhooks';

  const fetchEvents = async () => {
    setIsLoading(true);
    try {
      const response = await fetch(`/api/webhooks?type=${filter}&limit=100`);
      const result = await response.json();
      
      if (result.success) {
        setEvents(result.data.events);
      }
    } catch (error) {
      toast.error('Erro ao carregar eventos');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
    
    // Poll for new events every 10 seconds
    const interval = setInterval(fetchEvents, 10000);
    return () => clearInterval(interval);
  }, [filter]);

  const clearEvents = async () => {
    try {
      await fetch('/api/webhooks', { method: 'DELETE' });
      setEvents([]);
      toast.success('Eventos limpos');
    } catch (error) {
      toast.error('Erro ao limpar eventos');
    }
  };

  const copyWebhookUrl = () => {
    navigator.clipboard.writeText(webhookUrl);
    setCopied(true);
    toast.success('URL copiada!');
    setTimeout(() => setCopied(false), 2000);
  };

  const filteredEvents = filter === 'all' 
    ? events 
    : events.filter((e) => e.type === filter);

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-white">Webhooks</h1>
            <p className="text-gray-400">Monitore os eventos recebidos em tempo real</p>
          </div>
          <div className="flex gap-2">
            <Button variant="ghost" onClick={fetchEvents}>
              <RefreshCw className="h-4 w-4 mr-2" />
              Atualizar
            </Button>
            <Button variant="danger" onClick={clearEvents} disabled={events.length === 0}>
              <Trash2 className="h-4 w-4 mr-2" />
              Limpar
            </Button>
          </div>
        </div>

        {/* Webhook URL Card */}
        <Card variant="glow">
          <CardContent className="py-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-400 mb-1">URL do Webhook</p>
                <p className="text-white font-mono text-sm">{webhookUrl}</p>
              </div>
              <Button variant="secondary" onClick={copyWebhookUrl}>
                {copied ? (
                  <Check className="h-4 w-4 mr-2" />
                ) : (
                  <Copy className="h-4 w-4 mr-2" />
                )}
                {copied ? 'Copiado' : 'Copiar'}
              </Button>
            </div>
            <p className="text-xs text-gray-500 mt-2">
              Configure esta URL no painel da OWN para receber notificações de transações, liquidações e cadastros.
            </p>
          </CardContent>
        </Card>

        {/* Filter Tabs */}
        <div className="flex gap-2">
          {(['all', 'transaction', 'settlement', 'merchant'] as const).map((type) => (
            <button
              key={type}
              onClick={() => setFilter(type)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                filter === type
                  ? 'bg-neon-blue/20 text-neon-blue border border-neon-blue/30'
                  : 'bg-fakini-card text-gray-400 border border-fakini-border hover:text-white'
              }`}
            >
              {type === 'all' ? 'Todos' : eventTypeConfig[type].label}
              {type !== 'all' && (
                <span className="ml-2 text-xs">
                  ({events.filter((e) => e.type === type).length})
                </span>
              )}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Events List */}
          <Card variant="default" padding="none" className="h-[600px] overflow-hidden">
            <CardHeader className="border-b border-fakini-border">
              <CardTitle className="flex items-center gap-2">
                <Bell className="h-5 w-5 text-neon-blue" />
                Eventos Recebidos
                <span className="text-sm font-normal text-gray-500">
                  ({filteredEvents.length})
                </span>
              </CardTitle>
            </CardHeader>
            <div className="overflow-y-auto h-[calc(100%-60px)]">
              {isLoading ? (
                <div className="flex items-center justify-center h-full">
                  <Spinner size="lg" />
                </div>
              ) : filteredEvents.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-center px-4">
                  <Webhook className="h-12 w-12 text-gray-600 mb-4" />
                  <p className="text-gray-400">Nenhum evento recebido</p>
                  <p className="text-sm text-gray-500 mt-1">
                    Os eventos aparecerão aqui em tempo real
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-fakini-border">
                  {filteredEvents.map((event) => {
                    const config = eventTypeConfig[event.type];
                    const Icon = config.icon;

                    return (
                      <button
                        key={event.id}
                        onClick={() => setSelectedEvent(event)}
                        className={`w-full p-4 text-left hover:bg-fakini-card/50 transition-colors ${
                          selectedEvent?.id === event.id ? 'bg-fakini-card/50' : ''
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <div className={`p-2 rounded-lg ${
                            config.color === 'info' ? 'bg-blue-500/10' :
                            config.color === 'success' ? 'bg-green-500/10' :
                            'bg-yellow-500/10'
                          }`}>
                            <Icon className={`h-4 w-4 ${
                              config.color === 'info' ? 'text-blue-400' :
                              config.color === 'success' ? 'text-green-400' :
                              'text-yellow-400'
                            }`} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                              <Badge 
                                variant={config.color as any} 
                                size="sm"
                              >
                                {config.label}
                              </Badge>
                              <span className="text-xs text-gray-500">
                                {new Date(event.timestamp).toLocaleTimeString('pt-BR')}
                              </span>
                            </div>
                            <p className="text-sm text-white mt-1 truncate">
                              {event.type === 'transaction' && event.data.identificadorTransacao}
                              {event.type === 'settlement' && `Liquidação #${event.data.lancamentoId}`}
                              {event.type === 'merchant' && `Protocolo ${event.data.protocoloCore}`}
                            </p>
                            {event.type === 'transaction' && (
                              <p className="text-xs text-gray-400 mt-0.5">
                                {formatCurrency(event.data.valor || 0)} • {event.data.statusTransacao}
                              </p>
                            )}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </Card>

          {/* Event Detail */}
          <Card variant="default" padding="none" className="h-[600px] overflow-hidden">
            <CardHeader className="border-b border-fakini-border">
              <CardTitle>Detalhes do Evento</CardTitle>
            </CardHeader>
            <div className="p-4 overflow-y-auto h-[calc(100%-60px)]">
              {selectedEvent ? (
                <div className="space-y-4">
                  <div className="flex items-center gap-2">
                    <Badge variant={eventTypeConfig[selectedEvent.type].color as any}>
                      {eventTypeConfig[selectedEvent.type].label}
                    </Badge>
                    <span className="text-sm text-gray-500">
                      {formatDate(selectedEvent.timestamp, 'datetime')}
                    </span>
                  </div>

                  <div>
                    <p className="text-xs text-gray-500 mb-1">ID do Evento</p>
                    <p className="text-sm text-white font-mono">{selectedEvent.id}</p>
                  </div>

                  <div>
                    <p className="text-xs text-gray-500 mb-2">Payload</p>
                    <pre className="p-4 bg-fakini-darker rounded-lg overflow-x-auto text-xs text-gray-300 font-mono">
                      {JSON.stringify(selectedEvent.data, null, 2)}
                    </pre>
                  </div>

                  <Button
                    variant="secondary"
                    className="w-full"
                    onClick={() => {
                      navigator.clipboard.writeText(JSON.stringify(selectedEvent.data, null, 2));
                      toast.success('Payload copiado!');
                    }}
                  >
                    <Copy className="h-4 w-4 mr-2" />
                    Copiar Payload
                  </Button>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center h-full text-center">
                  <Webhook className="h-12 w-12 text-gray-600 mb-4" />
                  <p className="text-gray-400">Selecione um evento</p>
                  <p className="text-sm text-gray-500 mt-1">
                    Clique em um evento para ver seus detalhes
                  </p>
                </div>
              )}
            </div>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}
