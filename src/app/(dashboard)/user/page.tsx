'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useUserStore } from '@/store/user';
import { formatCurrency, formatRelativeTime } from '@/lib/utils';
import {
  QrCode,
  Wallet,
  ShoppingBag,
  CreditCard,
  Plus,
  Eye,
  RefreshCw,
  ArrowUpRight,
} from 'lucide-react';

export default function UserDashboardPage() {
  const {
    profile,
    wallet,
    orders,
    transactions,
    qrCode,
    isLoading,
    fetchProfile,
    fetchWallet,
    fetchOrders,
    fetchTransactions,
    fetchQRCode,
    refreshWallet,
  } = useUserStore();

  useEffect(() => {
    // Load user dashboard data
    fetchProfile();
    fetchWallet();
    fetchOrders({ limit: 5 });
    fetchTransactions({ limit: 5 });
    fetchQRCode();
  }, []);

  const handleRefreshWallet = async () => {
    await refreshWallet();
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-64 mb-4"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-32 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            Welcome back, {profile?.name}!
          </h1>
          <p className="text-gray-600 mt-2">
            Manage your wallet, orders, and profile settings.
          </p>
        </div>
        <div className="flex space-x-3">
          <Link href="/dashboard/user/wallet/topup">
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Top Up Wallet
            </Button>
          </Link>
        </div>
      </div>

      {/* QR Code & Wallet Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* QR Code Display */}
        <Card>
          <CardHeader className="text-center">
            <CardTitle>Your QR Code</CardTitle>
            <CardDescription>Show this to restaurant staff to place orders</CardDescription>
          </CardHeader>
          <CardContent className="text-center">
            {qrCode ? (
              <div className="space-y-4">
                <div className="mx-auto w-48 h-48 bg-white border-2 border-gray-200 rounded-lg p-4 shadow-lg">
                  <img
                    src={qrCode.imageUrl}
                    alt="Your QR Code"
                    className="w-full h-full object-contain"
                  />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-900">QR Code: {qrCode.code}</p>
                  <p className="text-xs text-gray-500">Assigned to your account</p>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="mx-auto w-48 h-48 bg-gray-100 border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center">
                  <QrCode className="h-16 w-16 text-gray-400" />
                </div>
                <div>
                  <h3 className="text-lg font-medium text-gray-900">No QR Code Assigned</h3>
                  <p className="text-sm text-gray-500">
                    Visit a restaurant with Sokonet to get your QR code assigned.
                  </p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Wallet Summary */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Digital Wallet</CardTitle>
              <CardDescription>Your current balance and recent activity</CardDescription>
            </div>
            <Button variant="outline" size="sm" onClick={handleRefreshWallet}>
              <RefreshCw className="h-4 w-4" />
            </Button>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="text-center p-6 bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg">
                <div className="text-3xl font-bold text-gray-900">
                  {formatCurrency(wallet?.balance || 0)}
                </div>
                <p className="text-sm text-gray-600 mt-1">Available Balance</p>
              </div>

              <div className="flex space-x-3">
                <Link href="/dashboard/user/wallet/topup" className="flex-1">
                  <Button className="w-full">
                    <Plus className="mr-2 h-4 w-4" />
                    Top Up
                  </Button>
                </Link>
                <Link href="/dashboard/user/wallet" className="flex-1">
                  <Button variant="outline" className="w-full">
                    <Eye className="mr-2 h-4 w-4" />
                    View History
                  </Button>
                </Link>
              </div>

              {wallet?.lastTopUpAt && (
                <p className="text-xs text-gray-500 text-center">
                  Last top-up: {formatRelativeTime(wallet.lastTopUpAt)}
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Orders & Transactions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Orders */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Recent Orders</CardTitle>
              <CardDescription>Your latest restaurant orders</CardDescription>
            </div>
            <Link href="/dashboard/user/orders">
              <Button variant="outline" size="sm">
                <Eye className="mr-2 h-4 w-4" />
                View All
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            {orders.length > 0 ? (
              <div className="space-y-4">
                {orders.map((order) => (
                  <div key={order.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                        <ShoppingBag className="h-5 w-5 text-green-600" />
                      </div>
                      <div>
                        <p className="font-medium">Order #{order.id}</p>
                        <p className="text-sm text-gray-600">
                          {order.OrderItems?.length || 0} items
                        </p>
                        <p className="text-xs text-gray-500">
                          {formatRelativeTime(order.createdAt)}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-medium">{formatCurrency(order.totalAmount)}</p>
                      <Badge
                        variant={
                          order.status === 'delivered'
                            ? 'default'
                            : order.status === 'cancelled'
                            ? 'destructive'
                            : 'secondary'
                        }
                      >
                        {order.status}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-6">
                <ShoppingBag className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-2 text-sm font-medium text-gray-900">No orders yet</h3>
                <p className="mt-1 text-sm text-gray-500">
                  Use your QR code at a restaurant to place your first order.
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent Transactions */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Recent Transactions</CardTitle>
              <CardDescription>Your wallet transaction history</CardDescription>
            </div>
            <Link href="/dashboard/user/transactions">
              <Button variant="outline" size="sm">
                <Eye className="mr-2 h-4 w-4" />
                View All
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            {transactions.length > 0 ? (
              <div className="space-y-4">
                {transactions.map((transaction) => (
                  <div key={transaction.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center space-x-3">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                        transaction.type === 'topup'
                          ? 'bg-green-100'
                          : transaction.type === 'purchase'
                          ? 'bg-blue-100'
                          : 'bg-red-100'
                      }`}>
                        {transaction.type === 'topup' ? (
                          <ArrowUpRight className="h-5 w-5 text-green-600" />
                        ) : transaction.type === 'purchase' ? (
                          <ShoppingBag className="h-5 w-5 text-blue-600" />
                        ) : (
                          <RefreshCw className="h-5 w-5 text-red-600" />
                        )}
                      </div>
                      <div>
                        <p className="font-medium capitalize">{transaction.type}</p>
                        <p className="text-sm text-gray-600">
                          {transaction.paymentMethod}
                        </p>
                        <p className="text-xs text-gray-500">
                          {formatRelativeTime(transaction.createdAt)}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className={`font-medium ${
                        transaction.type === 'topup' ? 'text-green-600' : 'text-red-600'
                      }`}>
                        {transaction.type === 'topup' ? '+' : '-'}
                        {formatCurrency(Math.abs(transaction.amount))}
                      </p>
                      <Badge
                        variant={
                          transaction.status === 'paid'
                            ? 'default'
                            : transaction.status === 'failed'
                            ? 'destructive'
                            : 'secondary'
                        }
                      >
                        {transaction.status}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-6">
                <CreditCard className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-2 text-sm font-medium text-gray-900">No transactions yet</h3>
                <p className="mt-1 text-sm text-gray-500">
                  Top up your wallet to see transaction history.
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="cursor-pointer hover:shadow-lg transition-shadow">
          <Link href="/dashboard/user/wallet">
            <CardContent className="p-6">
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                  <Wallet className="h-6 w-6 text-green-600" />
                </div>
                <div>
                  <h3 className="font-medium text-gray-900">Manage Wallet</h3>
                  <p className="text-sm text-gray-600">Top up and view balance</p>
                </div>
              </div>
            </CardContent>
          </Link>
        </Card>

        <Card className="cursor-pointer hover:shadow-lg transition-shadow">
          <Link href="/dashboard/user/orders">
            <CardContent className="p-6">
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                  <ShoppingBag className="h-6 w-6 text-blue-600" />
                </div>
                <div>
                  <h3 className="font-medium text-gray-900">Order History</h3>
                  <p className="text-sm text-gray-600">Track your orders</p>
                </div>
              </div>
            </CardContent>
          </Link>
        </Card>

        <Card className="cursor-pointer hover:shadow-lg transition-shadow">
          <Link href="/dashboard/user/profile">
            <CardContent className="p-6">
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                  <QrCode className="h-6 w-6 text-purple-600" />
                </div>
                <div>
                  <h3 className="font-medium text-gray-900">QR Code</h3>
                  <p className="text-sm text-gray-600">View and download</p>
                </div>
              </div>
            </CardContent>
          </Link>
        </Card>
      </div>
    </div>
  );
}