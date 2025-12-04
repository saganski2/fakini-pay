import { getOwnApiClient } from './ownAuth';
import type {
  MerchantRegistrationRequest,
  MerchantRegistrationResponse,
  Protocol,
  TariffBasket,
  Activity,
  MerchantData,
} from '@/types';

/**
 * Cadastrar novo estabelecimento (credenciamento lojista)
 */
export async function registerMerchant(
  data: MerchantRegistrationRequest
): Promise<MerchantRegistrationResponse> {
  const client = await getOwnApiClient();

  const response = await client.post<MerchantRegistrationResponse>(
    '/agilli/parceiro/v2/cadastrarConveniada',
    data
  );

  return response.data;
}

/**
 * Consultar protocolos de credenciamento
 */
export async function fetchProtocols(params: {
  cnpjEstabelecimento?: string;
  dataInicial?: string;
  dataFinal?: string;
}): Promise<Protocol[]> {
  const client = await getOwnApiClient();

  const response = await client.get<Protocol[]>(
    '/agilli/parceiro/consultarProtocolos',
    { params }
  );

  return response.data;
}

/**
 * Consultar protocolo por número
 */
export async function fetchProtocolByNumber(
  protocoloCore: string,
  cnpjEstabelecimento: string
): Promise<Protocol | null> {
  const protocols = await fetchProtocols({ cnpjEstabelecimento });
  return protocols.find((p) => p.protocoloCore === protocoloCore) || null;
}

/**
 * Consultar cestas de tarifas
 */
export async function fetchTariffBaskets(nomeCesta?: string): Promise<TariffBasket[]> {
  const client = await getOwnApiClient();

  const response = await client.get<TariffBasket[]>(
    '/agilli/parceiro/v2/consultarCesta',
    { params: nomeCesta ? { nomeCesta } : {} }
  );

  return response.data;
}

/**
 * Consultar atividades (CNAE/MCC)
 */
export async function fetchActivities(descCnae?: string): Promise<Activity[]> {
  const client = await getOwnApiClient();

  const response = await client.get<Activity[]>(
    '/agilli/parceiro/v2/consultarAtividades',
    { params: descCnae ? { descCnae } : {} }
  );

  return response.data;
}

/**
 * Consultar dados cadastrais de estabelecimento
 */
export async function fetchMerchantData(params: {
  cpfCnpj?: string;
  contrato?: string;
  dataCadastro?: string;
}): Promise<MerchantData[]> {
  const client = await getOwnApiClient();

  const response = await client.get<MerchantData[]>(
    '/agilli/indicadores/v2/cadastrais',
    { params }
  );

  return response.data;
}

/**
 * Agrupar cestas por nome
 */
export function groupBasketsByName(baskets: TariffBasket[]) {
  const grouped: Record<string, TariffBasket[]> = {};

  for (const basket of baskets) {
    if (!grouped[basket.nomeCesta]) {
      grouped[basket.nomeCesta] = [];
    }
    grouped[basket.nomeCesta].push(basket);
  }

  return Object.entries(grouped).map(([nome, tarifas]) => ({
    id: tarifas[0].cestaId,
    nome,
    tarifas,
  }));
}

/**
 * Preparar payload de credenciamento a partir de formulário
 */
export function prepareMerchantPayload(
  formData: any,
  cnpjParceiro: string,
  idCesta: number,
  tarifas: { id: number; valor: number }[]
): MerchantRegistrationRequest {
  const identificadorCliente = [
    formData.cnpj,
    formData.externalId || formData.cnpj,
    cnpjParceiro,
    formData.emailResponsavel,
    formData.cpfResponsavel,
  ].join('/');

  return {
    cnpj: formData.cnpj,
    cnpjCanalWL: formData.cnpjCanalWL || '',
    cnpjOrigem: '',
    identificadorCliente,
    urlCallback: formData.urlCallback || '',
    razaoSocial: formData.razaoSocial,
    nomeFantasia: formData.nomeFantasia,
    cnae: formData.cnae,
    ramoAtividade: formData.ramoAtividade,
    faturamentoPrevisto: Number(formData.faturamentoPrevisto),
    email: formData.email,
    dddComercial: formData.dddComercial,
    telefoneComercial: formData.telefoneComercial,
    cep: formData.cep,
    logradouro: formData.logradouro,
    numeroEndereco: Number(formData.numeroEndereco),
    complemento: formData.complemento || '',
    bairro: formData.bairro,
    municipio: formData.municipio,
    uf: formData.uf,
    dddCel: formData.dddCel,
    telefoneCelular: formData.telefoneCelular,
    responsavelAssinatura: formData.responsavelAssinatura,
    quantidadePos: Number(formData.quantidadePos),
    faturamentoContratado: Number(formData.faturamentoContratado),
    antecipacaoAutomatica: formData.antecipacaoAutomatica ? 'S' : 'N',
    taxaAntecipacao: formData.antecipacaoAutomatica ? Number(formData.taxaAntecipacao) : undefined,
    tipoAntecipacao: formData.antecipacaoAutomatica ? formData.tipoAntecipacao : undefined,
    mcc: formData.mcc,
    tipoContrato: 'W',
    codConfiguracao: '',
    cnpjParceiro,
    protocoloCore: formData.protocoloCore || ' ',
    idCesta,
    tarifacao: tarifas,
    codBanco: formData.codBanco,
    agencia: formData.agencia,
    digAgencia: formData.digAgencia,
    numConta: formData.numConta,
    digConta: formData.digConta,
    hashAceite: 'X',
    terminais: [],
    documentosSocios: formData.documentosSocios || [
      {
        identificacao: formData.cpfResponsavel,
        anexos: [{ nomeArquivo: 'semAnexo.jpg', conteudo: 'EM BRANCO', tipo: 'BRANCO' as const }],
      },
    ],
    anexos: formData.anexos || [
      { nomeArquivo: 'semAnexo.jpg', conteudo: 'EM BRANCO', tipo: 'BRANCO' as const },
    ],
    outrosMeiosCaptura: formData.habilitarEcommerce
      ? [{ meioCaptura: 'ECOMMERCE' as const }]
      : undefined,
  };
}

/**
 * Validar dados de credenciamento
 */
export function validateMerchantData(data: Partial<MerchantRegistrationRequest>): string[] {
  const errors: string[] = [];

  if (!data.cnpj) errors.push('CNPJ é obrigatório');
  if (!data.razaoSocial) errors.push('Razão Social é obrigatória');
  if (!data.nomeFantasia) errors.push('Nome Fantasia é obrigatório');
  if (!data.cnae) errors.push('CNAE é obrigatório');
  if (!data.mcc) errors.push('MCC é obrigatório');
  if (!data.email) errors.push('E-mail é obrigatório');
  if (!data.cep) errors.push('CEP é obrigatório');
  if (!data.logradouro) errors.push('Logradouro é obrigatório');
  if (!data.bairro) errors.push('Bairro é obrigatório');
  if (!data.municipio) errors.push('Município é obrigatório');
  if (!data.uf) errors.push('UF é obrigatório');
  if (!data.codBanco) errors.push('Código do Banco é obrigatório');
  if (!data.agencia) errors.push('Agência é obrigatória');
  if (!data.numConta) errors.push('Número da Conta é obrigatório');

  return errors;
}

/**
 * Status do protocolo para exibição
 */
export function getProtocolStatusInfo(status: Protocol['status']) {
  const statusMap = {
    'EM ANALISE': {
      label: 'Em Análise',
      color: 'yellow',
      description: 'O cadastro está sendo analisado pela equipe',
    },
    'ERRO': {
      label: 'Indeferido',
      color: 'red',
      description: 'O cadastro foi indeferido',
    },
    'SUCESSO': {
      label: 'Deferido',
      color: 'green',
      description: 'Cadastro aprovado pela gestão de contratos',
    },
    'REPROVED': {
      label: 'Reprovado (Biometria)',
      color: 'red',
      description: 'Cadastro reprovado na validação biométrica',
    },
    'APPROVED': {
      label: 'Aprovado',
      color: 'green',
      description: 'Cadastro totalmente aprovado',
    },
  };

  return statusMap[status] || { label: status, color: 'gray', description: '' };
}
