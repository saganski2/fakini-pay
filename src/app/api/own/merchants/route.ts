import { NextRequest, NextResponse } from 'next/server';
import { registerMerchant, fetchProtocols, fetchTariffBaskets, fetchActivities } from '@/services/merchants';

// POST - Cadastrar novo estabelecimento
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const result = await registerMerchant(body);

    return NextResponse.json({
      success: true,
      data: result,
    });
  } catch (error: any) {
    console.error('Merchant registration error:', error);
    return NextResponse.json(
      { 
        success: false,
        error: error.response?.data?.message || error.message || 'Erro ao cadastrar estabelecimento',
        details: error.response?.data?.camposValidados || null,
      },
      { status: error.response?.status || 500 }
    );
  }
}

// GET - Consultar protocolos, cestas ou atividades
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type');

    switch (type) {
      case 'protocols': {
        const cnpjEstabelecimento = searchParams.get('cnpjEstabelecimento');
        const dataInicial = searchParams.get('dataInicial');
        const dataFinal = searchParams.get('dataFinal');

        const protocols = await fetchProtocols({
          cnpjEstabelecimento: cnpjEstabelecimento || undefined,
          dataInicial: dataInicial || undefined,
          dataFinal: dataFinal || undefined,
        });

        return NextResponse.json({
          success: true,
          data: protocols,
        });
      }

      case 'baskets': {
        const nomeCesta = searchParams.get('nomeCesta');
        const baskets = await fetchTariffBaskets(nomeCesta || undefined);

        return NextResponse.json({
          success: true,
          data: baskets,
        });
      }

      case 'activities': {
        const descCnae = searchParams.get('descCnae');
        const activities = await fetchActivities(descCnae || undefined);

        return NextResponse.json({
          success: true,
          data: activities,
        });
      }

      default:
        return NextResponse.json(
          { error: 'Tipo de consulta não especificado (protocols, baskets, activities)' },
          { status: 400 }
        );
    }
  } catch (error: any) {
    console.error('Merchant query error:', error);
    return NextResponse.json(
      { 
        success: false,
        error: error.message || 'Erro na consulta' 
      },
      { status: 500 }
    );
  }
}
