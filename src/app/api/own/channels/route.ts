import { NextRequest, NextResponse } from 'next/server';
import { createChannel, fetchChannelByCnpj, fetchChannelsByName, fetchEcommerceToken } from '@/services/channels';

// POST - Cadastrar canal
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    if (!body.cnpj) {
      return NextResponse.json(
        { error: 'CNPJ é obrigatório' },
        { status: 400 }
      );
    }

    const result = await createChannel({
      cnpj: body.cnpj,
      nome: body.nome,
    });

    return NextResponse.json({
      success: true,
      data: result,
    });
  } catch (error: any) {
    console.error('Channel creation error:', error);
    return NextResponse.json(
      { 
        success: false,
        error: error.response?.data?.message || error.message || 'Erro ao cadastrar canal',
      },
      { status: error.response?.status || 500 }
    );
  }
}

// GET - Consultar canais
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const cnpj = searchParams.get('cnpj');
    const nome = searchParams.get('nome');
    const type = searchParams.get('type');

    if (type === 'ecommerce-token') {
      const numeroContrato = searchParams.get('numeroContrato');
      if (!numeroContrato) {
        return NextResponse.json(
          { error: 'numeroContrato é obrigatório' },
          { status: 400 }
        );
      }

      const token = await fetchEcommerceToken(numeroContrato);
      return NextResponse.json({
        success: true,
        data: token,
      });
    }

    if (cnpj) {
      const channel = await fetchChannelByCnpj(cnpj);
      return NextResponse.json({
        success: true,
        data: channel,
      });
    }

    if (nome) {
      const channels = await fetchChannelsByName(nome);
      return NextResponse.json({
        success: true,
        data: channels,
      });
    }

    return NextResponse.json(
      { error: 'Informe cnpj ou nome para consulta' },
      { status: 400 }
    );
  } catch (error: any) {
    console.error('Channel query error:', error);
    return NextResponse.json(
      { 
        success: false,
        error: error.message || 'Erro na consulta de canais' 
      },
      { status: 500 }
    );
  }
}
