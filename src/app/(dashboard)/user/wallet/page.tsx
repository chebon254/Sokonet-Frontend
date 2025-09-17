'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { useUserStore } from '@/store/user';
import { formatCurrency, formatRelativeTime, getStatusColor } from '@/lib/utils';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { walletTopUpSchema, type WalletTopUpFormData } from '@/lib/validations';
import {
  Wallet,
  Plus,
  RefreshCw,
  CreditCard,
  ArrowUpRight,
  ArrowDownLeft,
  History,
  Smartphone,
  Loader2,
  TrendingUp,
} from 'lucide-react';
import { toast } from 'sonner';

const TOP_UP_PRESETS = [
  { value: 10000, label: 'KES 100', popular: false },
  { value: 50000, label: 'KES 500', popular: true },
  { value: 100000, label: 'KES 1,000', popular: true },
  { value: 200000, label: 'KES 2,000', popular: false },
  { value: 500000, label: 'KES 5,000', popular: false },
];

const TRANSACTION_TYPE_FILTERS = [
  { value: '', label: 'All Transactions' },
  { value: 'topup', label: 'Top-ups' },
  { value: 'purchase', label: 'Purchases' },
  { value: 'refund', label: 'Refunds' },
];

export default function WalletPage() {
  const {
    wallet,
    transactions,
    transactionsLoading,
    walletLoading,
    fetchWallet,
    fetchTransactions,
    topUpWallet,
    refreshWallet,
    error,
  } = useUserStore();

  const [isTopUpDialogOpen, setIsTopUpDialogOpen] = useState(false);
  const [selectedAmount, setSelectedAmount] = useState<number>(0);
  const [isProcessingTopUp, setIsProcessingTopUp] = useState(false);
  const [typeFilter, setTypeFilter] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
    reset,
  } = useForm<WalletTopUpFormData>({
    resolver: zodResolver(walletTopUpSchema),
    defaultValues: {
      amount: 0,
    },
  });

  const customAmount = watch('amount');

  useEffect(() => {
    fetchWallet();
    fetchTransactions({ page: 1, limit: 20 });
  }, [fetchWallet, fetchTransactions]);

  const handlePresetSelect = (amount: number) => {
    setSelectedAmount(amount);
    setValue('amount', amount);
  };

  const handleTopUp = async (data: WalletTopUpFormData) => {
    try {
      setIsProcessingTopUp(true);
      const result = await topUpWallet(data.amount);

      // Redirect to Pesapal payment page
      window.location.href = result.paymentUrl;

      toast.success('Redirecting to payment gateway...');
    } catch (error: any) {
      const message = error.response?.data?.message || 'Top-up failed. Please try again.';
      toast.error(message);
    } finally {
      setIsProcessingTopUp(false);
    }
  };

  const handleRefresh = async () => {
    await refreshWallet();
    await fetchTransactions({ page: 1, limit: 20 });
    toast.success('Wallet refreshed');
  };

  const openTopUpDialog = () => {
    setIsTopUpDialogOpen(true);
    reset();
    setSelectedAmount(0);
  };

  const getTransactionIcon = (type: string, status: string) => {
    if (type === 'topup') {
      return <ArrowUpRight className="h-4 w-4 text-green-600" />;
    } else if (type === 'purchase') {
      return <ArrowDownLeft className="h-4 w-4 text-red-600" />;
    } else if (type === 'refund') {
      return <RefreshCw className="h-4 w-4 text-blue-600" />;
    }
    return <CreditCard className="h-4 w-4 text-gray-600" />;
  };

  const getTransactionAmount = (transaction: any) => {
    const isPositive = transaction.type === 'topup' || transaction.type === 'refund';
    return (
      <span className={isPositive ? 'text-green-600' : 'text-red-600'}>
        {isPositive ? '+' : '-'}{formatCurrency(Math.abs(transaction.amount))}
      </span>
    );
  };

  const filteredTransactions = typeFilter
    ? transactions.filter(t => t.type === typeFilter)
    : transactions;

  if (walletLoading) {
    return (
      <div className="space-y-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-64 mb-4"></div>
          <div className="h-48 bg-gray-200 rounded mb-4"></div>
          <div className="h-64 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Digital Wallet</h1>
          <p className="text-gray-600 mt-2">
            Manage your balance and view transaction history.
          </p>
        </div>
        <div className="flex space-x-3">
          <Button variant="outline" onClick={handleRefresh} disabled={walletLoading}>
            <RefreshCw className={`mr-2 h-4 w-4 ${walletLoading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
          <Button onClick={openTopUpDialog}>
            <Plus className="mr-2 h-4 w-4" />
            Top Up Wallet
          </Button>
        </div>
      </div>

      {/* Wallet Balance Card */}
      <Card className="bg-gradient-to-r from-blue-500 to-purple-600 text-white">
        <CardContent className="p-8">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-blue-100 text-lg">Available Balance</p>
              <p className="text-4xl font-bold mt-2">
                {formatCurrency(wallet?.balance || 0)}
              </p>
              {wallet?.lastTopUpAt && (
                <p className="text-blue-200 text-sm mt-2">
                  Last top-up: {formatRelativeTime(wallet.lastTopUpAt)}
                </p>
              )}
            </div>
            <div className="text-right">
              <Wallet className="h-16 w-16 text-blue-200" />
            </div>
          </div>

          <div className="flex space-x-4 mt-6">
            <Button
              variant="secondary"
              onClick={openTopUpDialog}
              className="flex-1"
            >
              <Plus className="mr-2 h-4 w-4" />
              Top Up
            </Button>
            <Button
              variant="outline"
              className="flex-1 text-white border-white hover:bg-white hover:text-blue-600"
              asChild
            >
              <Link href="/dashboard/user/orders">
                <History className="mr-2 h-4 w-4" />
                View Orders
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="p-2 bg-green-100 rounded-lg">
                <ArrowUpRight className="h-6 w-6 text-green-600" />
              </div>
              <div className="ml-4">
                <p className="text-2xl font-bold">
                  {transactions.filter(t => t.type === 'topup').length}
                </p>
                <p className="text-sm text-gray-600">Top-ups</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="p-2 bg-red-100 rounded-lg">
                <ArrowDownLeft className="h-6 w-6 text-red-600" />
              </div>
              <div className="ml-4">
                <p className="text-2xl font-bold">
                  {transactions.filter(t => t.type === 'purchase').length}
                </p>
                <p className="text-sm text-gray-600">Purchases</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="p-2 bg-purple-100 rounded-lg">
                <TrendingUp className="h-6 w-6 text-purple-600" />
              </div>
              <div className="ml-4">
                <p className="text-2xl font-bold">
                  {formatCurrency(
                    transactions
                      .filter(t => t.type === 'topup' && t.status === 'paid')
                      .reduce((sum, t) => sum + t.amount, 0)
                  )}
                </p>
                <p className="text-sm text-gray-600">Total Topped Up</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Transaction History */}
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <div>
              <CardTitle>Transaction History</CardTitle>
              <CardDescription>Your recent wallet transactions</CardDescription>
            </div>
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Filter by type" />
              </SelectTrigger>
              <SelectContent>
                {TRANSACTION_TYPE_FILTERS.map((filter) => (
                  <SelectItem key={filter.value} value={filter.value}>
                    {filter.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent>
          {filteredTransactions.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Type</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Payment Method</TableHead>
                  <TableHead>Date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredTransactions.map((transaction) => (
                  <TableRow key={transaction.id}>
                    <TableCell>
                      <div className="flex items-center space-x-3">
                        <div className="p-2 bg-gray-100 rounded-lg">
                          {getTransactionIcon(transaction.type, transaction.status)}
                        </div>
                        <div>
                          <p className="font-medium capitalize">
                            {transaction.type}
                          </p>
                          {transaction.Order && (
                            <p className="text-xs text-gray-500">
                              Order #{transaction.Order.id}
                            </p>
                          )}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <span className="font-medium">
                        {getTransactionAmount(transaction)}
                      </span>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          transaction.status === 'paid' ? 'default' :
                          transaction.status === 'failed' ? 'destructive' :
                          'secondary'
                        }
                        className={getStatusColor(transaction.status)}
                      >
                        {transaction.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-2">
                        {transaction.paymentMethod === 'mpesa' ? (
                          <Smartphone className="h-4 w-4 text-green-600" />
                        ) : (
                          <CreditCard className="h-4 w-4 text-blue-600" />
                        )}
                        <span className="capitalize text-sm">
                          {transaction.paymentMethod}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm text-gray-600">
                        {formatRelativeTime(transaction.createdAt)}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <div className="text-center py-8">
              <History className="mx-auto h-12 w-12 text-gray-400 mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                {typeFilter ? 'No transactions found' : 'No transactions yet'}
              </h3>
              <p className="text-sm text-gray-600">
                {typeFilter
                  ? `No ${typeFilter} transactions found.`
                  : 'Your transaction history will appear here.'}
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Top Up Dialog */}
      <Dialog open={isTopUpDialogOpen} onOpenChange={setIsTopUpDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Top Up Wallet</DialogTitle>
            <DialogDescription>
              Add money to your wallet to place orders at restaurants.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit(handleTopUp)} className="space-y-6">
            {/* Preset Amounts */}
            <div className="space-y-3">
              <Label>Quick Amounts</Label>
              <div className="grid grid-cols-2 gap-3">
                {TOP_UP_PRESETS.map((preset) => (
                  <Card
                    key={preset.value}
                    className={`cursor-pointer transition-all relative ${
                      selectedAmount === preset.value
                        ? 'border-blue-500 bg-blue-50'
                        : 'hover:border-gray-400'
                    }`}
                    onClick={() => handlePresetSelect(preset.value)}
                  >
                    <CardContent className="p-3 text-center">
                      <p className="font-medium">{preset.label}</p>
                      {preset.popular && (
                        <Badge
                          className="absolute -top-2 -right-2 text-xs"
                          variant="secondary"
                        >
                          Popular
                        </Badge>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>

            {/* Custom Amount */}
            <div className="space-y-2">
              <Label htmlFor="customAmount">Custom Amount (KES)</Label>
              <Input
                id="customAmount"
                type="number"
                step="0.01"
                min="1"
                max="500000"
                placeholder="Enter custom amount"
                {...register('amount', { valueAsNumber: true })}
                className={errors.amount ? 'border-red-500' : ''}
              />
              <p className="text-xs text-gray-500">
                Min: KES 1.00 • Max: KES 500,000.00
              </p>
              {errors.amount && (
                <p className="text-sm text-red-600">{errors.amount.message}</p>
              )}
            </div>

            {/* Payment Methods Info */}
            <div className="bg-gray-50 rounded-lg p-4">
              <h4 className="font-medium mb-2">Payment Methods</h4>
              <div className="space-y-2 text-sm">
                <div className="flex items-center space-x-2">
                  <CreditCard className="h-4 w-4 text-blue-600" />
                  <span>Visa, Mastercard</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Smartphone className="h-4 w-4 text-green-600" />
                  <span>M-Pesa Mobile Money</span>
                </div>
              </div>
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsTopUpDialogOpen(false)}
                disabled={isProcessingTopUp}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={isProcessingTopUp || !customAmount || customAmount < 100}
              >
                {isProcessingTopUp ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    <Plus className="mr-2 h-4 w-4" />
                    Top Up {formatCurrency(customAmount || 0)}
                  </>
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {error && (
        <div className="fixed bottom-4 right-4 bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
          {error}
        </div>
      )}
    </div>
  );
}