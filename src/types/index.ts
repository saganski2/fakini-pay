// =============================================
// TIPOS DA API OWN - ADQUIRÊNCIA
// =============================================

// Autenticação OAuth2
export interface OwnAuthRequest {
  client_id: string;
  client_secret: string;
  scope: string;
  grant_type: 'client_credentials';
}

export interface OwnAuthResponse {
  access_token: string;
  expires_in: number;
  refresh_expires_in: number;
  token_type: 'Bearer';
  'not-before-policy': number;
  scope: string;
}

// Transações
export interface TransactionRequest {
  cnpjCliente: string;
  docParceiro?: string | null;
  identificadorTransacao?: string | null;
  statusTransacao?: 'VENDA CONFIRMADA' | 'VENDA ESTORNADA' | null;
  dataInicial: string;
  dataFinal: string;
}

export interface TransactionInstallmentDetail {
  id: number;
  parcelaId: number;
  valorBrutoAntecipado: number;
  valorLiquidoAntecipado: number;
  taxaAntecipacao: number;
  dataAntecipacao: string;
}

export interface TransactionInstallment {
  parcelaId: number;
  statusPagamento: 'Em aberto' | 'Pago' | 'Liquidado Parcialmente';
  dataHoraTransacao: string;
  mdr: number;
  numeroParcela: number;
  valorParcela: number;
  dataPagamentoReal?: string;
  valorAntecipado: number;
  taxaAntecipada: number;
  antecipado: 'S' | 'N';
  identificadorTransacao: string;
  numeroTitulo: string;
  detalheAntecipacao?: TransactionInstallmentDetail[];
}

export interface Transaction {
  cnpjCpfCliente: string;
  cnpjCpfParceiro: string;
  identificadorTransacao: string;
  data: string;
  numeroSerieEquipamento: string;
  valor: number;
  quantidadeParcelas: number;
  mdr: number;
  valorAntecipacaoTotal: number;
  taxaAntecipacaoTotal: number;
  statusTransacao: 
    | 'VENDA CONFIRMADA' 
    | 'VENDA ESTORNADA' 
    | 'VENDA CANCELADA' 
    | 'VENDA PENDENTE' 
    | 'VENDA LIQUIDADA' 
    | 'VENDA LIQUIDADA PARCIALMENTE';
  bandeira: string;
  modalidade: string;
  codigoAutorizacao: string;
  numeroCartao: string;
  parcelas: TransactionInstallment[];
}

// Liquidações
export interface Settlement {
  lancamentoId: number;
  statusPagamento: 'Pago' | 'Liquidado Parcialmente';
  dataPagamentoPrevista: string;
  numeroParcela: number;
  valor: number;
  valorBrutoTransacao: number;
  valorLiquidoTransacao: number;
  valorMDR: number;
  dataPagamentoReal: string;
  antecipada: 'S' | 'N';
  flagAntecipado: 'S' | 'N';
  identificadorTransacao: string;
  bandeira: string;
  modalidade: string;
  codigoCliente: string;
  docParceiro: string;
  cnpjCpfParceiro: string;
  nsuTransacao: string;
  numeroTitulo: number;
}

// Credenciamento
export interface MerchantAttachment {
  nomeArquivo: string;
  conteudo: string; // Base64
  tipo: 'RGFRENTE' | 'RGVERSO' | 'CPF' | 'CNH' | 'COMPROVANTE_ENDERECO' | 'CONTRATO_SOCIAL' | 'TERMO_ADESAO' | 'BRANCO';
}

export interface PartnerDocument {
  identificacao: string; // CPF do sócio
  anexos: MerchantAttachment[];
}

export interface Terminal {
  numeroSerie: string;
  modelo: string;
}

export interface TariffItem {
  id: number;
  valor: number;
}

export interface OtherCaptureMethod {
  meioCaptura: 'ECOMMERCE';
}

export interface MerchantRegistrationRequest {
  cnpj: string;
  cnpjCanalWL?: string;
  cnpjOrigem?: string;
  identificadorCliente: string;
  urlCallback?: string;
  razaoSocial: string;
  nomeFantasia: string;
  cnae: string;
  ramoAtividade: string;
  faturamentoPrevisto: number;
  email: string;
  dddComercial: string;
  telefoneComercial: string;
  cep: string;
  logradouro: string;
  numeroEndereco: number;
  complemento?: string;
  bairro: string;
  municipio: string;
  uf: string;
  dddCel: string;
  telefoneCelular: string;
  responsavelAssinatura: string;
  quantidadePos: number;
  faturamentoContratado: number;
  antecipacaoAutomatica: 'S' | 'N';
  taxaAntecipacao?: number;
  tipoAntecipacao?: 'ROTATIVO' | 'SEMANAL' | 'MENSAL' | 'QUINZENAL';
  mcc: string;
  tipoContrato: 'W';
  codConfiguracao?: string;
  cnpjParceiro: string;
  protocoloCore?: string;
  numeroContrato?: string;
  idCesta: number;
  tarifacao: TariffItem[];
  codBanco: string;
  agencia: string;
  digAgencia: string;
  numConta: string;
  digConta: string;
  hashAceite: string;
  terminais?: Terminal[];
  documentosSocios: PartnerDocument[];
  anexos: MerchantAttachment[];
  outrosMeiosCaptura?: OtherCaptureMethod[];
}

export interface MerchantRegistrationResponse {
  protocolo: string;
  status: 'EM ANALISE';
}

// Protocolos
export interface Protocol {
  protocoloCore: string;
  dataRecebimento: string;
  identificadorCliente: string | null;
  contrato: string;
  status: 'EM ANALISE' | 'ERRO' | 'SUCESSO' | 'REPROVED' | 'APPROVED';
  motivo: string;
  tipo: 'CREDENCIAMENTO' | 'ADITIVO';
  reenvio: 'S' | 'N';
  cnpjWL: string;
  cnpjEstabelecimento: string;
  detalhesCadastro: any | null;
}

// Cestas de Tarifas
export interface TariffBasket {
  cestaId: number;
  nomeCesta: string;
  cestaValorId: number;
  produto: string;
  valor: number;
  faixaInicial: number;
  faixaFinal?: number;
  valorMinimo: number;
}

// Atividades (CNAE/MCC)
export interface Activity {
  codCnae: string;
  descCnae: string;
  codMcc: number;
}

// Dados Cadastrais
export interface MerchantData {
  cnpj: string;
  contrato: string;
  modalidade: string;
  valor: number;
  razaoSocial: string;
  nomeFantasia: string;
  mccId: number;
  mcc: number;
  uf: string;
  dataEntrada: string;
  cidade: string;
}

// Equipamentos
export interface EquipmentConfig {
  numeroSerie?: string;
  modelo: 'POS GPOS 700' | 'POS GPOS 700 MINI' | 'POS GPOS 760' | 'POS IWL251' | 'POS MOVE 2500' | 'POS PAX D195' | 'POS PAX Q92X' | 'POS PAX S920';
  numeroSerieAntigo?: string;
}

export interface EquipmentConfigRequest {
  terminais: EquipmentConfig[];
  numeroContrato: string;
}

// Canais (White Label)
export interface Channel {
  id: number;
  cnpj: string;
  nome: string;
  dataCadastro: string;
}

export interface ChannelCreateRequest {
  cnpj: string;
  nome?: string;
}

// E-commerce Token
export interface EcommerceToken {
  channelId: string;
  token: string;
}

// Webhooks
export interface WebhookTransactionEvent {
  mcc: string;
  mdr: number;
  data: string;
  valor: number;
  cartao: string;
  bandeira: string;
  contrato: string;
  modalide: string;
  terminal: string;
  cnpjCliente: string;
  docParceiro: string;
  numeroSerie: string;
  customFields: string;
  nomePortador: string | null;
  tipoTransacao: 'VENDA CONFIRMADA' | 'VENDA ESTORNADA';
  quantidadeParcela: string;
  identificadorTransacao: string;
}

export interface WebhookSettlementEvent {
  lancamentoId: string;
  statusPagamento: string;
  dataPagamentoPrevista: string;
  mdr: string;
  numeroParcela: string;
  valor: string;
  dataPagamentoReal: string;
  valorAntecipado: string;
  taxaAntecipacao: string;
  antecipada: 'S' | 'N';
  identificadorTransacao: string;
  bandeira: string;
  modalidade: string;
  codigoCliente: string;
  docParceiro: string;
  nsuTransacao: string;
  numeroTitulo: string;
}

export interface WebhookMerchantEvent {
  protocoloCore: string;
  identificadorCliente: string;
  contrato: string;
  status: 'SUCESSO' | 'ERRO';
  tipo: 'CREDENCIAMENTO' | 'ADITIVO';
  motivo?: string;
  reenvio: 'S' | 'N';
}

// Dashboard Analytics
export interface DashboardMetrics {
  totalTransactions: number;
  totalValue: number;
  totalMdr: number;
  totalNetValue: number;
  averageTicket: number;
  confirmedTransactions: number;
  reversedTransactions: number;
  settledTransactions: number;
  pendingTransactions: number;
}

export interface DailyTransactionData {
  date: string;
  value: number;
  count: number;
}

export interface EquipmentVolumeData {
  equipmentSerial: string;
  value: number;
  count: number;
}

export interface TopClientData {
  document: string;
  name?: string;
  value: number;
  count: number;
}

// API Response Wrappers
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

// Form Types
export interface LoginFormData {
  email: string;
  password: string;
}

export interface DateRangeFilter {
  startDate: string;
  endDate: string;
}

export interface TransactionFilters extends DateRangeFilter {
  cnpjCliente?: string;
  docParceiro?: string;
  statusTransacao?: string;
}

// User & Session
export interface User {
  id: string;
  email: string;
  name: string;
  role: 'admin' | 'operator' | 'viewer';
}

export interface Session {
  user: User;
  accessToken: string;
  expiresAt: number;
}
