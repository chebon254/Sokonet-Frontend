import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Authentication - Sokonet',
  description: 'Sign in or create your Sokonet account',
};

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="auth-layout">
      {children}
    </div>
  );
}