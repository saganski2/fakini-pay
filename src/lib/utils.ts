import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

// Merge Tailwind classes
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Format currency (BRL)
export function formatCurrency(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value);
}

// Format percentage
export function formatPercentage(value: number, decimals = 2): string {
  return `${value.toFixed(decimals)}%`;
}

// Format CNPJ
export function formatCnpj(cnpj: string): string {
  const cleaned = cnpj.replace(/\D/g, '');
  return cleaned.replace(
    /^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/,
    '$1.$2.$3/$4-$5'
  );
}

// Format CPF
export function formatCpf(cpf: string): string {
  const cleaned = cpf.replace(/\D/g, '');
  return cleaned.replace(/^(\d{3})(\d{3})(\d{3})(\d{2})$/, '$1.$2.$3-$4');
}

// Format document (CPF or CNPJ)
export function formatDocument(doc: string): string {
  const cleaned = doc.replace(/\D/g, '');
  if (cleaned.length === 11) {
    return formatCpf(cleaned);
  } else if (cleaned.length === 14) {
    return formatCnpj(cleaned);
  }
  return doc;
}

// Format phone
export function formatPhone(phone: string): string {
  const cleaned = phone.replace(/\D/g, '');
  if (cleaned.length === 10) {
    return cleaned.replace(/^(\d{2})(\d{4})(\d{4})$/, '($1) $2-$3');
  } else if (cleaned.length === 11) {
    return cleaned.replace(/^(\d{2})(\d{5})(\d{4})$/, '($1) $2-$3');
  }
  return phone;
}

// Format date
export function formatDate(date: string | Date, format: 'short' | 'long' | 'datetime' = 'short'): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  
  if (format === 'short') {
    return d.toLocaleDateString('pt-BR');
  } else if (format === 'long') {
    return d.toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    });
  } else {
    return d.toLocaleString('pt-BR');
  }
}

// Parse date string for API
export function parseDateForApi(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

// Parse datetime string for API
export function parseDateTimeForApi(date: Date, endOfDay = false): string {
  const dateStr = parseDateForApi(date);
  return endOfDay ? `${dateStr} 23:59` : `${dateStr} 00:00`;
}

// Mask card number
export function maskCardNumber(cardNumber: string): string {
  if (cardNumber.includes('*')) return cardNumber;
  const cleaned = cardNumber.replace(/\D/g, '');
  if (cleaned.length >= 16) {
    return `${cleaned.slice(0, 4)}****${cleaned.slice(-4)}`;
  }
  return cardNumber;
}

// Get status color
export function getStatusColor(status: string): string {
  const statusColors: Record<string, string> = {
    'VENDA CONFIRMADA': 'text-status-success',
    'VENDA ESTORNADA': 'text-status-error',
    'VENDA CANCELADA': 'text-status-error',
    'VENDA PENDENTE': 'text-status-warning',
    'VENDA LIQUIDADA': 'text-neon-blue',
    'VENDA LIQUIDADA PARCIALMENTE': 'text-status-info',
    'EM ANALISE': 'text-status-warning',
    'SUCESSO': 'text-status-success',
    'APPROVED': 'text-status-success',
    'ERRO': 'text-status-error',
    'REPROVED': 'text-status-error',
    'Pago': 'text-status-success',
    'Em aberto': 'text-status-warning',
    'Liquidado Parcialmente': 'text-status-info',
  };
  return statusColors[status] || 'text-gray-400';
}

// Get status badge color
export function getStatusBadgeClasses(status: string): string {
  const baseClasses = 'px-2 py-1 rounded-full text-xs font-medium';
  const statusClasses: Record<string, string> = {
    'VENDA CONFIRMADA': 'bg-green-500/20 text-green-400 border border-green-500/30',
    'VENDA ESTORNADA': 'bg-red-500/20 text-red-400 border border-red-500/30',
    'VENDA CANCELADA': 'bg-red-500/20 text-red-400 border border-red-500/30',
    'VENDA PENDENTE': 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30',
    'VENDA LIQUIDADA': 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30',
    'VENDA LIQUIDADA PARCIALMENTE': 'bg-blue-500/20 text-blue-400 border border-blue-500/30',
    'EM ANALISE': 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30',
    'SUCESSO': 'bg-green-500/20 text-green-400 border border-green-500/30',
    'APPROVED': 'bg-green-500/20 text-green-400 border border-green-500/30',
    'ERRO': 'bg-red-500/20 text-red-400 border border-red-500/30',
    'REPROVED': 'bg-red-500/20 text-red-400 border border-red-500/30',
  };
  return `${baseClasses} ${statusClasses[status] || 'bg-gray-500/20 text-gray-400 border border-gray-500/30'}`;
}

// Validate CNPJ
export function validateCnpj(cnpj: string): boolean {
  const cleaned = cnpj.replace(/\D/g, '');
  if (cleaned.length !== 14) return false;
  if (/^(\d)\1+$/.test(cleaned)) return false;

  let size = cleaned.length - 2;
  let numbers = cleaned.substring(0, size);
  const digits = cleaned.substring(size);
  let sum = 0;
  let pos = size - 7;

  for (let i = size; i >= 1; i--) {
    sum += parseInt(numbers.charAt(size - i)) * pos--;
    if (pos < 2) pos = 9;
  }

  let result = sum % 11 < 2 ? 0 : 11 - (sum % 11);
  if (result !== parseInt(digits.charAt(0))) return false;

  size = size + 1;
  numbers = cleaned.substring(0, size);
  sum = 0;
  pos = size - 7;

  for (let i = size; i >= 1; i--) {
    sum += parseInt(numbers.charAt(size - i)) * pos--;
    if (pos < 2) pos = 9;
  }

  result = sum % 11 < 2 ? 0 : 11 - (sum % 11);
  return result === parseInt(digits.charAt(1));
}

// Validate CPF
export function validateCpf(cpf: string): boolean {
  const cleaned = cpf.replace(/\D/g, '');
  if (cleaned.length !== 11) return false;
  if (/^(\d)\1+$/.test(cleaned)) return false;

  let sum = 0;
  for (let i = 0; i < 9; i++) {
    sum += parseInt(cleaned.charAt(i)) * (10 - i);
  }
  let result = 11 - (sum % 11);
  if (result === 10 || result === 11) result = 0;
  if (result !== parseInt(cleaned.charAt(9))) return false;

  sum = 0;
  for (let i = 0; i < 10; i++) {
    sum += parseInt(cleaned.charAt(i)) * (11 - i);
  }
  result = 11 - (sum % 11);
  if (result === 10 || result === 11) result = 0;
  return result === parseInt(cleaned.charAt(10));
}

// Validate document (CPF or CNPJ)
export function validateDocument(doc: string): boolean {
  const cleaned = doc.replace(/\D/g, '');
  if (cleaned.length === 11) return validateCpf(cleaned);
  if (cleaned.length === 14) return validateCnpj(cleaned);
  return false;
}

// Debounce function
export function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout | null = null;
  
  return (...args: Parameters<T>) => {
    if (timeout) clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
}

// Sleep function for delays
export function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// Generate random ID
export function generateId(): string {
  return Math.random().toString(36).substring(2) + Date.now().toString(36);
}

// Truncate text
export function truncate(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength - 3) + '...';
}

// Calculate percentage change
export function calculatePercentageChange(current: number, previous: number): number {
  if (previous === 0) return current > 0 ? 100 : 0;
  return ((current - previous) / previous) * 100;
}

// Group array by key
export function groupBy<T, K extends keyof any>(
  array: T[],
  keyFn: (item: T) => K
): Record<K, T[]> {
  return array.reduce((groups, item) => {
    const key = keyFn(item);
    if (!groups[key]) groups[key] = [];
    groups[key].push(item);
    return groups;
  }, {} as Record<K, T[]>);
}

// Sum array by key
export function sumBy<T>(array: T[], key: keyof T): number {
  return array.reduce((sum, item) => {
    const value = item[key];
    return sum + (typeof value === 'number' ? value : 0);
  }, 0);
}

// File to Base64
export function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      const result = reader.result as string;
      // Remove data URL prefix
      const base64 = result.split(',')[1];
      resolve(base64);
    };
    reader.onerror = error => reject(error);
  });
}
