import { NextRequest, NextResponse } from 'next/server';
import { configureEquipment, EQUIPMENT_MODELS } from '@/services/equipment';

// POST - Configurar equipamento
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    if (!body.numeroContrato) {
      return NextResponse.json(
        { error: 'numeroContrato é obrigatório' },
        { status: 400 }
      );
    }

    if (!body.terminais || !Array.isArray(body.terminais) || body.terminais.length === 0) {
      return NextResponse.json(
        { error: 'terminais deve ser um array com pelo menos um item' },
        { status: 400 }
      );
    }

    const result = await configureEquipment({
      terminais: body.terminais,
      numeroContrato: body.numeroContrato,
    });

    return NextResponse.json({
      success: true,
      data: result,
    });
  } catch (error: any) {
    console.error('Equipment configuration error:', error);
    return NextResponse.json(
      { 
        success: false,
        error: error.response?.data?.message || error.message || 'Erro ao configurar equipamento',
      },
      { status: error.response?.status || 500 }
    );
  }
}

// GET - Listar modelos disponíveis
export async function GET() {
  return NextResponse.json({
    success: true,
    data: {
      models: EQUIPMENT_MODELS,
    },
  });
}
