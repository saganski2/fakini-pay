import { getOwnApiClient } from './ownAuth';
import type { Channel, ChannelCreateRequest, EcommerceToken } from '@/types';

/**
 * Cadastrar novo canal
 */
export async function createChannel(data: ChannelCreateRequest): Promise<Channel> {
  const client = await getOwnApiClient();

  const response = await client.post<Channel>(
    '/agilli/canal/cadastrar',
    data
  );

  return response.data;
}

/**
 * Consultar canal por CNPJ
 */
export async function fetchChannelByCnpj(cnpj: string): Promise<Channel> {
  const client = await getOwnApiClient();

  const response = await client.get<Channel>(
    '/agilli/canal/cnpjcanal',
    { params: { cnpj } }
  );

  return response.data;
}

/**
 * Consultar canais por nome
 */
export async function fetchChannelsByName(nome: string): Promise<Channel[]> {
  const client = await getOwnApiClient();

  const response = await client.get<Channel[]>(
    '/agilli/canal/nomecanal',
    { params: { nome } }
  );

  return response.data;
}

/**
 * Consultar token de e-commerce
 */
export async function fetchEcommerceToken(numeroContrato: string): Promise<EcommerceToken> {
  const client = await getOwnApiClient();

  const response = await client.get<EcommerceToken>(
    '/agilli/ecommerce/token',
    { params: { numeroContrato } }
  );

  return response.data;
}

/**
 * Validar CNPJ do canal
 */
export async function validateChannelCnpj(cnpj: string): Promise<boolean> {
  try {
    await fetchChannelByCnpj(cnpj);
    return true;
  } catch {
    return false;
  }
}

/**
 * Formatar data de cadastro do canal
 */
export function formatChannelDate(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}
