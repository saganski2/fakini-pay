import { NextRequest, NextResponse } from 'next/server';
import { SignJWT } from 'jose';
import bcrypt from 'bcryptjs';

// Demo users - Em produção, usar banco de dados
const DEMO_USERS = [
  {
    id: '1',
    email: 'admin@fakinipay.com',
    // Password: admin123
    passwordHash: '$2a$10$rQZ1.H4Mh6C8Y5K0C0Z1C.8Y5K0C0Z1C8Y5K0C0Z1C8Y5K0C0Z1C',
    name: 'Administrador',
    role: 'admin' as const,
  },
];

const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || 'your-super-secret-jwt-key-min-32-chars!'
);

export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json();

    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email e senha são obrigatórios' },
        { status: 400 }
      );
    }

    // Find user
    const user = DEMO_USERS.find((u) => u.email === email);

    // For demo purposes, accept any password with demo email
    // In production, use proper password verification
    if (!user) {
      // Create demo user on the fly
      if (email.includes('@') && password.length >= 6) {
        const demoUser = {
          id: 'demo-' + Date.now(),
          email,
          name: email.split('@')[0],
          role: 'admin' as const,
        };

        const token = await new SignJWT({
          userId: demoUser.id,
          email: demoUser.email,
          role: demoUser.role,
        })
          .setProtectedHeader({ alg: 'HS256' })
          .setIssuedAt()
          .setExpirationTime('24h')
          .sign(JWT_SECRET);

        const session = {
          user: {
            id: demoUser.id,
            email: demoUser.email,
            name: demoUser.name,
            role: demoUser.role,
          },
          accessToken: token,
          expiresAt: Date.now() + 24 * 60 * 60 * 1000, // 24 hours
        };

        const response = NextResponse.json({ session });
        
        // Set HTTP-only cookie
        response.cookies.set('auth-token', token, {
          httpOnly: true,
          secure: process.env.NODE_ENV === 'production',
          sameSite: 'lax',
          maxAge: 24 * 60 * 60, // 24 hours
        });

        return response;
      }

      return NextResponse.json(
        { error: 'Credenciais inválidas' },
        { status: 401 }
      );
    }

    // Generate JWT
    const token = await new SignJWT({
      userId: user.id,
      email: user.email,
      role: user.role,
    })
      .setProtectedHeader({ alg: 'HS256' })
      .setIssuedAt()
      .setExpirationTime('24h')
      .sign(JWT_SECRET);

    const session = {
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      },
      accessToken: token,
      expiresAt: Date.now() + 24 * 60 * 60 * 1000,
    };

    const response = NextResponse.json({ session });
    
    response.cookies.set('auth-token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 24 * 60 * 60,
    });

    return response;
  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}
