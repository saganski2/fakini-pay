'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Eye, EyeOff, Mail, Lock } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { Logo } from '@/components/layout';
import { Button, Input, Card } from '@/components/ui';
import { useAuthStore } from '@/store';

const loginSchema = z.object({
  email: z.string().email('E-mail inválido'),
  password: z.string().min(6, 'Senha deve ter pelo menos 6 caracteres'),
});

type LoginFormData = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const router = useRouter();
  const { login, isLoading } = useAuthStore();
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginFormData) => {
    const success = await login(data.email, data.password);
    
    if (success) {
      toast.success('Login realizado com sucesso!');
      router.push('/dashboard');
    } else {
      toast.error('Credenciais inválidas');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-fakini">
      {/* Background decorations */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-neon-blue/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-neon-green/10 rounded-full blur-3xl" />
      </div>

      <div className="w-full max-w-md relative z-10">
        {/* Logo */}
        <div className="text-center mb-8">
          <Logo size="lg" className="justify-center" />
          <p className="mt-4 text-gray-400">
            Sistema de Gestão de Adquirência
          </p>
        </div>

        {/* Login Card */}
        <Card variant="gradient" padding="lg" className="backdrop-blur-xl">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <div className="text-center mb-6">
              <h2 className="text-xl font-semibold text-white">Bem-vindo de volta</h2>
              <p className="text-sm text-gray-400 mt-1">
                Entre com suas credenciais para acessar
              </p>
            </div>

            <Input
              label="E-mail"
              type="email"
              placeholder="seu@email.com"
              leftIcon={<Mail className="h-4 w-4" />}
              error={errors.email?.message}
              {...register('email')}
            />

            <div className="relative">
              <Input
                label="Senha"
                type={showPassword ? 'text' : 'password'}
                placeholder="••••••••"
                leftIcon={<Lock className="h-4 w-4" />}
                rightIcon={
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="focus:outline-none"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                }
                error={errors.password?.message}
                {...register('password')}
              />
            </div>

            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  className="w-4 h-4 rounded border-fakini-border bg-fakini-dark text-neon-blue focus:ring-neon-blue"
                />
                <span className="text-sm text-gray-400">Lembrar-me</span>
              </label>
              <a href="#" className="text-sm text-neon-blue hover:text-neon-blue/80">
                Esqueceu a senha?
              </a>
            </div>

            <Button
              type="submit"
              className="w-full"
              size="lg"
              isLoading={isLoading}
            >
              Entrar
            </Button>
          </form>

          {/* Demo credentials */}
          <div className="mt-6 pt-6 border-t border-fakini-border">
            <p className="text-xs text-gray-500 text-center mb-3">
              Para demonstração, use qualquer e-mail válido e senha com 6+ caracteres
            </p>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="bg-fakini-dark/50 rounded p-2">
                <span className="text-gray-500">E-mail:</span>
                <span className="text-gray-300 ml-1">demo@fakinipay.com</span>
              </div>
              <div className="bg-fakini-dark/50 rounded p-2">
                <span className="text-gray-500">Senha:</span>
                <span className="text-gray-300 ml-1">demo123</span>
              </div>
            </div>
          </div>
        </Card>

        {/* Footer */}
        <p className="text-center text-xs text-gray-500 mt-8">
          © 2024 Fakini Pay. Todos os direitos reservados.
        </p>
      </div>
    </div>
  );
}
