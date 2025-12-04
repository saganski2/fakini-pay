'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { DashboardLayout } from '@/components/layout';
import { Card, CardHeader, CardTitle, CardContent, Button, Input, Select, Spinner } from '@/components/ui';
import { UserPlus, Building, CreditCard, FileText, Upload, CheckCircle, AlertCircle } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { validateCnpj, validateCpf, fileToBase64 } from '@/lib/utils';
import type { TariffBasket, Activity } from '@/types';

const merchantSchema = z.object({
  // Dados cadastrais
  cpfCnpj: z.string().min(11, 'CPF/CNPJ inválido'),
  razaoSocial: z.string().min(3, 'Razão social obrigatória'),
  nomeFantasia: z.string().min(3, 'Nome fantasia obrigatório'),
  email: z.string().email('E-mail inválido'),
  telefone: z.string().min(10, 'Telefone inválido'),
  
  // Endereço
  cep: z.string().length(8, 'CEP deve ter 8 dígitos'),
  logradouro: z.string().min(3, 'Logradouro obrigatório'),
  numero: z.string().min(1, 'Número obrigatório'),
  complemento: z.string().optional(),
  bairro: z.string().min(2, 'Bairro obrigatório'),
  cidade: z.string().min(2, 'Cidade obrigatória'),
  uf: z.string().length(2, 'UF inválida'),
  
  // Dados bancários
  codigoBanco: z.string().min(1, 'Banco obrigatório'),
  agencia: z.string().min(1, 'Agência obrigatória'),
  conta: z.string().min(1, 'Conta obrigatória'),
  digitoConta: z.string().min(1, 'Dígito obrigatório'),
  tipoConta: z.enum(['C', 'P']),
  
  // Configuração
  codigoCnae: z.string().min(1, 'CNAE obrigatório'),
  codigoMCC: z.string().min(1, 'MCC obrigatório'),
  cesta: z.string().min(1, 'Cesta de tarifas obrigatória'),
  
  // Responsável
  nomeResponsavel: z.string().min(3, 'Nome do responsável obrigatório'),
  cpfResponsavel: z.string().length(11, 'CPF do responsável inválido'),
  emailResponsavel: z.string().email('E-mail do responsável inválido'),
  telefoneResponsavel: z.string().min(10, 'Telefone do responsável inválido'),
});

type MerchantFormData = z.infer<typeof merchantSchema>;

const bankOptions = [
  { value: '001', label: '001 - Banco do Brasil' },
  { value: '033', label: '033 - Santander' },
  { value: '104', label: '104 - Caixa Econômica' },
  { value: '237', label: '237 - Bradesco' },
  { value: '341', label: '341 - Itaú' },
  { value: '756', label: '756 - Sicoob' },
  { value: '748', label: '748 - Sicredi' },
  { value: '077', label: '077 - Inter' },
  { value: '260', label: '260 - Nubank' },
  { value: '336', label: '336 - C6 Bank' },
];

const ufOptions = [
  { value: 'AC', label: 'AC' }, { value: 'AL', label: 'AL' }, { value: 'AP', label: 'AP' },
  { value: 'AM', label: 'AM' }, { value: 'BA', label: 'BA' }, { value: 'CE', label: 'CE' },
  { value: 'DF', label: 'DF' }, { value: 'ES', label: 'ES' }, { value: 'GO', label: 'GO' },
  { value: 'MA', label: 'MA' }, { value: 'MT', label: 'MT' }, { value: 'MS', label: 'MS' },
  { value: 'MG', label: 'MG' }, { value: 'PA', label: 'PA' }, { value: 'PB', label: 'PB' },
  { value: 'PR', label: 'PR' }, { value: 'PE', label: 'PE' }, { value: 'PI', label: 'PI' },
  { value: 'RJ', label: 'RJ' }, { value: 'RN', label: 'RN' }, { value: 'RS', label: 'RS' },
  { value: 'RO', label: 'RO' }, { value: 'RR', label: 'RR' }, { value: 'SC', label: 'SC' },
  { value: 'SP', label: 'SP' }, { value: 'SE', label: 'SE' }, { value: 'TO', label: 'TO' },
];

export default function CredenciamentoPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [step, setStep] = useState(1);
  const [baskets, setBaskets] = useState<TariffBasket[]>([]);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [documents, setDocuments] = useState<{
    contratoSocial?: File;
    comprovanteEndereco?: File;
    documentoIdentidade?: File;
  }>({});

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
    setValue,
  } = useForm<MerchantFormData>({
    resolver: zodResolver(merchantSchema),
    defaultValues: {
      tipoConta: 'C',
    },
  });

  // Fetch baskets and activities on mount
  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch baskets
        const basketsRes = await fetch('/api/own/merchants?type=baskets');
        const basketsData = await basketsRes.json();
        if (basketsData.success) {
          setBaskets(basketsData.data);
        }

        // Fetch activities
        const activitiesRes = await fetch('/api/own/merchants?type=activities');
        const activitiesData = await activitiesRes.json();
        if (activitiesData.success) {
          setActivities(activitiesData.data);
        }
      } catch (error) {
        console.error('Error fetching data:', error);
      }
    };

    fetchData();
  }, []);

  // CEP lookup
  const watchCep = watch('cep');
  useEffect(() => {
    const fetchCep = async () => {
      if (watchCep?.length === 8) {
        try {
          const res = await fetch(`https://viacep.com.br/ws/${watchCep}/json/`);
          const data = await res.json();
          if (!data.erro) {
            setValue('logradouro', data.logradouro);
            setValue('bairro', data.bairro);
            setValue('cidade', data.localidade);
            setValue('uf', data.uf);
          }
        } catch (error) {
          console.error('CEP lookup error:', error);
        }
      }
    };
    fetchCep();
  }, [watchCep, setValue]);

  const handleFileChange = (field: keyof typeof documents) => (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setDocuments((prev) => ({ ...prev, [field]: file }));
    }
  };

  const onSubmit = async (data: MerchantFormData) => {
    setIsLoading(true);

    try {
      // Convert documents to base64
      const docsBase64: Record<string, string> = {};
      for (const [key, file] of Object.entries(documents)) {
        if (file) {
          docsBase64[key] = await fileToBase64(file);
        }
      }

      // Find selected activity for MCC
      const selectedActivity = activities.find((a) => a.codCnae === data.codigoCnae);

      const payload = {
        cadastro: {
          cpfCnpj: data.cpfCnpj,
          razaoSocial: data.razaoSocial,
          nomeFantasia: data.nomeFantasia,
          email: data.email,
          telefone: data.telefone,
          cep: data.cep,
          logradouro: data.logradouro,
          numero: data.numero,
          complemento: data.complemento || '',
          bairro: data.bairro,
          cidade: data.cidade,
          uf: data.uf,
          codigoBanco: data.codigoBanco,
          agencia: data.agencia,
          conta: data.conta,
          digitoConta: data.digitoConta,
          tipoConta: data.tipoConta,
          codigoCnae: data.codigoCnae,
          codigoMCC: selectedActivity?.codMcc?.toString() || data.codigoMCC,
          responsavel: {
            nome: data.nomeResponsavel,
            cpf: data.cpfResponsavel,
            email: data.emailResponsavel,
            telefone: data.telefoneResponsavel,
          },
        },
        cesta: data.cesta,
        documentos: docsBase64,
      };

      const response = await fetch('/api/own/merchants', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const result = await response.json();

      if (result.success) {
        toast.success('Estabelecimento cadastrado com sucesso!');
        setStep(4); // Success step
      } else {
        throw new Error(result.error);
      }
    } catch (error: any) {
      toast.error(error.message || 'Erro ao cadastrar estabelecimento');
    } finally {
      setIsLoading(false);
    }
  };

  const basketOptions = baskets.map((b) => ({
    value: b.nomeCesta,
    label: `${b.nomeCesta} - ${b.produto}`,
  }));

  const activityOptions = activities.slice(0, 100).map((a) => ({
    value: a.codCnae,
    label: `${a.codCnae} - ${a.descCnae}`,
  }));

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold text-white">Credenciamento de Estabelecimento</h1>
          <p className="text-gray-400">Cadastre um novo estabelecimento para processar pagamentos</p>
        </div>

        {/* Progress Steps */}
        <div className="flex items-center justify-between mb-8">
          {['Dados Cadastrais', 'Endereço e Banco', 'Configuração', 'Conclusão'].map((label, idx) => (
            <div key={label} className="flex items-center">
              <div className={`flex items-center justify-center w-10 h-10 rounded-full border-2 ${
                step > idx + 1
                  ? 'bg-neon-green border-neon-green'
                  : step === idx + 1
                  ? 'bg-neon-blue/20 border-neon-blue text-neon-blue'
                  : 'border-fakini-border text-gray-500'
              }`}>
                {step > idx + 1 ? (
                  <CheckCircle className="h-5 w-5 text-fakini-black" />
                ) : (
                  <span className="font-semibold">{idx + 1}</span>
                )}
              </div>
              <span className={`ml-2 text-sm hidden md:block ${
                step === idx + 1 ? 'text-white' : 'text-gray-500'
              }`}>
                {label}
              </span>
              {idx < 3 && (
                <div className={`w-12 h-0.5 mx-4 ${
                  step > idx + 1 ? 'bg-neon-green' : 'bg-fakini-border'
                }`} />
              )}
            </div>
          ))}
        </div>

        <form onSubmit={handleSubmit(onSubmit)}>
          {/* Step 1: Dados Cadastrais */}
          {step === 1 && (
            <Card variant="glow">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Building className="h-5 w-5 text-neon-blue" />
                  Dados Cadastrais
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Input
                    label="CPF/CNPJ"
                    placeholder="00.000.000/0000-00"
                    error={errors.cpfCnpj?.message}
                    {...register('cpfCnpj')}
                  />
                  <Input
                    label="Razão Social"
                    placeholder="Nome da empresa"
                    error={errors.razaoSocial?.message}
                    {...register('razaoSocial')}
                  />
                  <Input
                    label="Nome Fantasia"
                    placeholder="Nome comercial"
                    error={errors.nomeFantasia?.message}
                    {...register('nomeFantasia')}
                  />
                  <Input
                    label="E-mail"
                    type="email"
                    placeholder="contato@empresa.com"
                    error={errors.email?.message}
                    {...register('email')}
                  />
                  <Input
                    label="Telefone"
                    placeholder="(00) 00000-0000"
                    error={errors.telefone?.message}
                    {...register('telefone')}
                  />
                </div>

                <div className="flex justify-end pt-4">
                  <Button type="button" onClick={() => setStep(2)}>
                    Próximo
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Step 2: Endereço e Banco */}
          {step === 2 && (
            <Card variant="glow">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CreditCard className="h-5 w-5 text-neon-blue" />
                  Endereço e Dados Bancários
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Endereço */}
                <div>
                  <h4 className="text-sm font-medium text-gray-400 mb-3">Endereço</h4>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <Input
                      label="CEP"
                      placeholder="00000-000"
                      error={errors.cep?.message}
                      {...register('cep')}
                    />
                    <div className="md:col-span-2">
                      <Input
                        label="Logradouro"
                        placeholder="Rua, Avenida..."
                        error={errors.logradouro?.message}
                        {...register('logradouro')}
                      />
                    </div>
                    <Input
                      label="Número"
                      placeholder="123"
                      error={errors.numero?.message}
                      {...register('numero')}
                    />
                    <Input
                      label="Complemento"
                      placeholder="Sala, Andar..."
                      {...register('complemento')}
                    />
                    <Input
                      label="Bairro"
                      placeholder="Centro"
                      error={errors.bairro?.message}
                      {...register('bairro')}
                    />
                    <Input
                      label="Cidade"
                      placeholder="São Paulo"
                      error={errors.cidade?.message}
                      {...register('cidade')}
                    />
                    <Select
                      label="UF"
                      options={ufOptions}
                      error={errors.uf?.message}
                      {...register('uf')}
                    />
                  </div>
                </div>

                {/* Dados Bancários */}
                <div>
                  <h4 className="text-sm font-medium text-gray-400 mb-3">Dados Bancários</h4>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <Select
                      label="Banco"
                      options={bankOptions}
                      error={errors.codigoBanco?.message}
                      {...register('codigoBanco')}
                    />
                    <Input
                      label="Agência"
                      placeholder="0001"
                      error={errors.agencia?.message}
                      {...register('agencia')}
                    />
                    <Input
                      label="Conta"
                      placeholder="12345"
                      error={errors.conta?.message}
                      {...register('conta')}
                    />
                    <Input
                      label="Dígito"
                      placeholder="0"
                      error={errors.digitoConta?.message}
                      {...register('digitoConta')}
                    />
                    <Select
                      label="Tipo de Conta"
                      options={[
                        { value: 'C', label: 'Conta Corrente' },
                        { value: 'P', label: 'Conta Poupança' },
                      ]}
                      error={errors.tipoConta?.message}
                      {...register('tipoConta')}
                    />
                  </div>
                </div>

                <div className="flex justify-between pt-4">
                  <Button type="button" variant="ghost" onClick={() => setStep(1)}>
                    Voltar
                  </Button>
                  <Button type="button" onClick={() => setStep(3)}>
                    Próximo
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Step 3: Configuração */}
          {step === 3 && (
            <Card variant="glow">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="h-5 w-5 text-neon-blue" />
                  Configuração e Responsável
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Configuração */}
                <div>
                  <h4 className="text-sm font-medium text-gray-400 mb-3">Configuração de Tarifas</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Select
                      label="Atividade (CNAE)"
                      options={activityOptions}
                      placeholder="Selecione a atividade"
                      error={errors.codigoCnae?.message}
                      {...register('codigoCnae')}
                    />
                    <Select
                      label="Cesta de Tarifas"
                      options={basketOptions}
                      placeholder="Selecione a cesta"
                      error={errors.cesta?.message}
                      {...register('cesta')}
                    />
                  </div>
                </div>

                {/* Responsável */}
                <div>
                  <h4 className="text-sm font-medium text-gray-400 mb-3">Responsável Legal</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Input
                      label="Nome Completo"
                      placeholder="João da Silva"
                      error={errors.nomeResponsavel?.message}
                      {...register('nomeResponsavel')}
                    />
                    <Input
                      label="CPF"
                      placeholder="000.000.000-00"
                      error={errors.cpfResponsavel?.message}
                      {...register('cpfResponsavel')}
                    />
                    <Input
                      label="E-mail"
                      type="email"
                      placeholder="responsavel@empresa.com"
                      error={errors.emailResponsavel?.message}
                      {...register('emailResponsavel')}
                    />
                    <Input
                      label="Telefone"
                      placeholder="(00) 00000-0000"
                      error={errors.telefoneResponsavel?.message}
                      {...register('telefoneResponsavel')}
                    />
                  </div>
                </div>

                {/* Documentos */}
                <div>
                  <h4 className="text-sm font-medium text-gray-400 mb-3">Documentos (Opcional)</h4>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-1.5">
                        Contrato Social
                      </label>
                      <label className="flex items-center justify-center gap-2 p-4 border-2 border-dashed border-fakini-border rounded-lg cursor-pointer hover:border-neon-blue/50 transition-colors">
                        <Upload className="h-5 w-5 text-gray-500" />
                        <span className="text-sm text-gray-400">
                          {documents.contratoSocial?.name || 'Selecionar arquivo'}
                        </span>
                        <input
                          type="file"
                          className="hidden"
                          accept=".pdf,.jpg,.png"
                          onChange={handleFileChange('contratoSocial')}
                        />
                      </label>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-1.5">
                        Comprovante de Endereço
                      </label>
                      <label className="flex items-center justify-center gap-2 p-4 border-2 border-dashed border-fakini-border rounded-lg cursor-pointer hover:border-neon-blue/50 transition-colors">
                        <Upload className="h-5 w-5 text-gray-500" />
                        <span className="text-sm text-gray-400">
                          {documents.comprovanteEndereco?.name || 'Selecionar arquivo'}
                        </span>
                        <input
                          type="file"
                          className="hidden"
                          accept=".pdf,.jpg,.png"
                          onChange={handleFileChange('comprovanteEndereco')}
                        />
                      </label>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-1.5">
                        Documento do Responsável
                      </label>
                      <label className="flex items-center justify-center gap-2 p-4 border-2 border-dashed border-fakini-border rounded-lg cursor-pointer hover:border-neon-blue/50 transition-colors">
                        <Upload className="h-5 w-5 text-gray-500" />
                        <span className="text-sm text-gray-400">
                          {documents.documentoIdentidade?.name || 'Selecionar arquivo'}
                        </span>
                        <input
                          type="file"
                          className="hidden"
                          accept=".pdf,.jpg,.png"
                          onChange={handleFileChange('documentoIdentidade')}
                        />
                      </label>
                    </div>
                  </div>
                </div>

                <div className="flex justify-between pt-4">
                  <Button type="button" variant="ghost" onClick={() => setStep(2)}>
                    Voltar
                  </Button>
                  <Button type="submit" isLoading={isLoading}>
                    <UserPlus className="h-4 w-4 mr-2" />
                    Cadastrar Estabelecimento
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Step 4: Success */}
          {step === 4 && (
            <Card variant="glow" className="text-center py-12">
              <CheckCircle className="h-16 w-16 text-neon-green mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-white mb-2">Cadastro Realizado!</h2>
              <p className="text-gray-400 mb-6">
                O estabelecimento foi cadastrado com sucesso e está aguardando análise.
              </p>
              <div className="flex justify-center gap-4">
                <Button variant="secondary" onClick={() => window.location.href = '/protocolos'}>
                  Ver Protocolos
                </Button>
                <Button onClick={() => {
                  setStep(1);
                  setDocuments({});
                }}>
                  Novo Cadastro
                </Button>
              </div>
            </Card>
          )}
        </form>
      </div>
    </DashboardLayout>
  );
}
