'use client';

import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui';
import { formatCurrency, formatDocument } from '@/lib/utils';
import { TrendingUp } from 'lucide-react';

interface TopClient {
  document: string;
  name?: string;
  value: number;
  count: number;
}

interface TopClientsProps {
  clients: TopClient[];
  title?: string;
}

export function TopClientsList({ clients, title = 'Top 10 Clientes' }: TopClientsProps) {
  const maxValue = Math.max(...clients.map((c) => c.value));

  return (
    <Card variant="glow">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <TrendingUp className="h-5 w-5 text-neon-green" />
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {clients.map((client, index) => {
            const percentage = (client.value / maxValue) * 100;
            
            return (
              <div key={client.document} className="relative">
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-semibold text-neon-blue w-6">
                      #{index + 1}
                    </span>
                    <div>
                      <p className="text-sm font-medium text-white">
                        {formatDocument(client.document)}
                      </p>
                      {client.name && (
                        <p className="text-xs text-gray-500">{client.name}</p>
                      )}
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-white">
                      {formatCurrency(client.value)}
                    </p>
                    <p className="text-xs text-gray-500">
                      {client.count} transações
                    </p>
                  </div>
                </div>
                {/* Progress bar */}
                <div className="ml-9 h-1.5 bg-fakini-muted rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-neon-blue to-neon-green rounded-full transition-all duration-500"
                    style={{ width: `${percentage}%` }}
                  />
                </div>
              </div>
            );
          })}

          {clients.length === 0 && (
            <p className="text-center text-gray-500 py-8">
              Nenhum cliente encontrado no período
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
