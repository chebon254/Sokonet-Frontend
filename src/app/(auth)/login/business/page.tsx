'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { useAuthStore } from '@/store/auth';
import { loginSchema, type LoginFormData } from '@/lib/validations';
import { QrCode, Building2, Eye, EyeOff, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

export default function BusinessLoginPage() {
  const router = useRouter();
  const { login } = useAuthStore();
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    setError,
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginFormData) => {
    try {
      setIsLoading(true);
      await login(data);

      toast.success('Login successful! Welcome back.');
      router.push('/dashboard/business');
    } catch (error: any) {
      const message = error.response?.data?.message || 'Login failed. Please try again.';

      if (message.includes('email')) {
        setError('email', { message });
      } else if (message.includes('password')) {
        setError('password', { message });
      } else {
        toast.error(message);
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md space-y-6">
        {/* Header */}
        <div className="text-center">
          <Link href="/" className="inline-flex items-center space-x-2 mb-6">
            <QrCode className="h-8 w-8 text-blue-600" />
            <span className="text-2xl font-bold text-gray-900">Sokonet</span>
          </Link>
          <div className="flex items-center justify-center mb-4">
            <div className="h-12 w-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <Building2 className="h-6 w-6 text-blue-600" />
            </div>
          </div>
          <h1 className="text-2xl font-bold text-gray-900">Business Login</h1>
          <p className="text-gray-600 mt-2">
            Access your restaurant management dashboard
          </p>
        </div>

        {/* Login Form */}
        <Card>
          <CardHeader>
            <CardTitle>Sign in to your account</CardTitle>
            <CardDescription>
              Enter your business email and password to continue
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Business Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="business@example.com"
                  {...register('email')}
                  className={errors.email ? 'border-red-500' : ''}
                />
                {errors.email && (
                  <p className="text-sm text-red-600">{errors.email.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Enter your password"
                    {...register('password')}
                    className={errors.password ? 'border-red-500 pr-10' : 'pr-10'}
                  />
                  <button
                    type="button"
                    className="absolute inset-y-0 right-0 pr-3 flex items-center"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4 text-gray-400" />
                    ) : (
                      <Eye className="h-4 w-4 text-gray-400" />
                    )}
                  </button>
                </div>
                {errors.password && (
                  <p className="text-sm text-red-600">{errors.password.message}</p>
                )}
              </div>

              <div className="flex items-center justify-between">
                <Link
                  href="/reset-password"
                  className="text-sm text-blue-600 hover:text-blue-500"
                >
                  Forgot your password?
                </Link>
              </div>

              <Button
                type="submit"
                className="w-full"
                disabled={isLoading}
              >
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Signing in...
                  </>
                ) : (
                  'Sign In'
                )}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Register Link */}
        <div className="text-center">
          <p className="text-gray-600">
            Don't have a business account?{' '}
            <Link
              href="/register/business"
              className="text-blue-600 hover:text-blue-500 font-medium"
            >
              Register your restaurant
            </Link>
          </p>
        </div>

        {/* Other Login Options */}
        <div className="text-center space-y-2">
          <p className="text-sm text-gray-500">Or sign in as:</p>
          <div className="flex justify-center space-x-4">
            <Link
              href="/login/user"
              className="text-sm text-gray-600 hover:text-gray-900"
            >
              Customer
            </Link>
            <span className="text-gray-300">•</span>
            <Link
              href="/login/admin"
              className="text-sm text-gray-600 hover:text-gray-900"
            >
              Admin
            </Link>
            <span className="text-gray-300">•</span>
            <Link
              href="/login/staff"
              className="text-sm text-gray-600 hover:text-gray-900"
            >
              Staff
            </Link>
          </div>
        </div>

        {/* Demo Notice */}
        <Alert>
          <AlertDescription className="text-center">
            <strong>Demo Credentials:</strong><br />
            Email: demo@restaurant.com<br />
            Password: Demo123!@#
          </AlertDescription>
        </Alert>
      </div>
    </div>
  );
}