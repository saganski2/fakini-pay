import { getOwnApiClient } from './ownAuth';
import type { EquipmentConfigRequest, EquipmentConfig } from '@/types';

// Modelos de equipamentos disponíveis
export const EQUIPMENT_MODELS = [
  'POS GPOS 700',
  'POS GPOS 700 MINI',
  'POS GPOS 760',
  'POS IWL251',
  'POS MOVE 2500',
  'POS PAX D195',
  'POS PAX Q92X',
  'POS PAX S920',
] as const;

export type EquipmentModel = typeof EQUIPMENT_MODELS[number];

interface ConfigureEquipmentResponse {
  status: string;
}

/**
 * Configurar equipamento (associar, trocar ou desativar)
 */
export async function configureEquipment(
  request: EquipmentConfigRequest
): Promise<ConfigureEquipmentResponse> {
  const client = await getOwnApiClient();

  const response = await client.post<ConfigureEquipmentResponse>(
    '/agilli/parceiro/configuraEquipamento',
    request
  );

  return response.data;
}

/**
 * Associar novo equipamento a um contrato
 */
export async function associateEquipment(
  numeroContrato: string,
  numeroSerie: string,
  modelo: EquipmentModel
): Promise<ConfigureEquipmentResponse> {
  return configureEquipment({
    terminais: [
      {
        numeroSerie,
        modelo,
      },
    ],
    numeroContrato,
  });
}

/**
 * Trocar equipamento em um contrato
 */
export async function swapEquipment(
  numeroContrato: string,
  numeroSerieNovo: string,
  modelo: EquipmentModel,
  numeroSerieAntigo: string
): Promise<ConfigureEquipmentResponse> {
  return configureEquipment({
    terminais: [
      {
        numeroSerie: numeroSerieNovo,
        modelo,
        numeroSerieAntigo,
      },
    ],
    numeroContrato,
  });
}

/**
 * Desativar equipamento de um contrato
 */
export async function deactivateEquipment(
  numeroContrato: string,
  modelo: EquipmentModel,
  numeroSerieAntigo: string
): Promise<ConfigureEquipmentResponse> {
  return configureEquipment({
    terminais: [
      {
        modelo,
        numeroSerieAntigo,
      },
    ],
    numeroContrato,
  });
}

/**
 * Configurar múltiplos equipamentos de uma vez
 */
export async function configureMultipleEquipments(
  numeroContrato: string,
  equipments: EquipmentConfig[]
): Promise<ConfigureEquipmentResponse> {
  return configureEquipment({
    terminais: equipments,
    numeroContrato,
  });
}

/**
 * Validar número de série do equipamento
 */
export function validateSerialNumber(serial: string): boolean {
  // Serial numbers typically have 8 alphanumeric characters
  const serialRegex = /^[A-Z0-9]{6,12}$/i;
  return serialRegex.test(serial);
}

/**
 * Formatar número de série para exibição
 */
export function formatSerialNumber(serial: string): string {
  return serial.toUpperCase();
}

/**
 * Obter informações do modelo de equipamento
 */
export function getEquipmentModelInfo(model: EquipmentModel) {
  const modelInfo: Record<EquipmentModel, { name: string; brand: string; type: string }> = {
    'POS GPOS 700': { name: 'GPOS 700', brand: 'Gertec', type: 'Android POS' },
    'POS GPOS 700 MINI': { name: 'GPOS 700 Mini', brand: 'Gertec', type: 'Android POS Compacto' },
    'POS GPOS 760': { name: 'GPOS 760', brand: 'Gertec', type: 'Android POS' },
    'POS IWL251': { name: 'IWL251', brand: 'Ingenico', type: 'POS Portátil' },
    'POS MOVE 2500': { name: 'Move 2500', brand: 'Ingenico', type: 'POS Portátil' },
    'POS PAX D195': { name: 'D195', brand: 'PAX', type: 'mPOS' },
    'POS PAX Q92X': { name: 'Q92X', brand: 'PAX', type: 'Android POS' },
    'POS PAX S920': { name: 'S920', brand: 'PAX', type: 'POS Portátil' },
  };

  return modelInfo[model];
}
