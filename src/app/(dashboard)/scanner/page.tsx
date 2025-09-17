'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogDescription,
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
import { useScannerStore } from '@/store/scanner';
import { formatCurrency, formatRelativeTime, getStatusColor } from '@/lib/utils';
import {
  QrCode,
  Scan,
  Users,
  UserCheck,
  Clock,
  Search,
  RefreshCw,
  CheckCircle,
  XCircle,
  User,
  MapPin,
  Phone,
} from 'lucide-react';
import { toast } from 'sonner';

export default function ScannerDashboard() {
  const {
    qrCodes,
    scannedSessions,
    stats,
    qrCodesLoading,
    sessionsLoading,
    fetchQRCodes,
    fetchScannedSessions,
    fetchStats,
    assignQRCode,
    unassignQRCode,
    error,
  } = useScannerStore();

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedQRCode, setSelectedQRCode] = useState<any>(null);
  const [isAssignDialogOpen, setIsAssignDialogOpen] = useState(false);
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [tableNumber, setTableNumber] = useState('');

  useEffect(() => {
    fetchQRCodes({ page: 1, limit: 100 });
    fetchScannedSessions({ page: 1, limit: 50 });
    fetchStats();
  }, [fetchQRCodes, fetchScannedSessions, fetchStats]);

  const handleRefresh = async () => {
    await fetchQRCodes({ page: 1, limit: 100 });
    await fetchScannedSessions({ page: 1, limit: 50 });
    await fetchStats();
    toast.success('Data refreshed');
  };

  const handleAssignQRCode = async () => {
    if (!selectedQRCode || !customerName || !customerPhone) {
      toast.error('Please fill in all required fields');
      return;
    }

    try {
      await assignQRCode(selectedQRCode.id, {
        customerName,
        customerPhone,
        tableNumber,
      });
      toast.success('QR Code assigned successfully');
      setIsAssignDialogOpen(false);
      resetAssignForm();
    } catch (error) {
      // Error handled by store
    }
  };

  const handleUnassignQRCode = async (qrCodeId: number) => {
    try {
      await unassignQRCode(qrCodeId);
      toast.success('QR Code unassigned successfully');
    } catch (error) {
      // Error handled by store
    }
  };

  const resetAssignForm = () => {
    setSelectedQRCode(null);
    setCustomerName('');
    setCustomerPhone('');
    setTableNumber('');
  };

  const openAssignDialog = (qrCode: any) => {
    setSelectedQRCode(qrCode);
    setIsAssignDialogOpen(true);
  };

  const filteredQRCodes = qrCodes.filter(qrCode =>
    !searchTerm ||
    qrCode.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (qrCode.assignedCustomerName && qrCode.assignedCustomerName.toLowerCase().includes(searchTerm.toLowerCase())) ||
    (qrCode.assignedCustomerPhone && qrCode.assignedCustomerPhone.includes(searchTerm))
  );

  const getQRCodeStatusIcon = (qrCode: any) => {
    if (qrCode.isAssigned) {
      return <UserCheck className="h-4 w-4 text-green-600" />;
    }
    return <QrCode className="h-4 w-4 text-gray-600" />;
  };

  const recentSessions = scannedSessions.slice(0, 10);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Scanner Dashboard</h1>
          <p className="text-gray-600 mt-2">
            Manage QR code assignments and track customer sessions.
          </p>
        </div>
        <Button onClick={handleRefresh} disabled={qrCodesLoading}>
          <RefreshCw className={`mr-2 h-4 w-4 ${qrCodesLoading ? 'animate-spin' : ''}`} />
          Refresh
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="p-2 bg-blue-100 rounded-lg">
                <QrCode className="h-6 w-6 text-blue-600" />
              </div>
              <div className="ml-4">
                <p className="text-2xl font-bold">{stats?.totalQRCodes || 0}</p>
                <p className="text-sm text-gray-600">Total QR Codes</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="p-2 bg-green-100 rounded-lg">
                <UserCheck className="h-6 w-6 text-green-600" />
              </div>
              <div className="ml-4">
                <p className="text-2xl font-bold">{stats?.assignedQRCodes || 0}</p>
                <p className="text-sm text-gray-600">Assigned</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="p-2 bg-yellow-100 rounded-lg">
                <Users className="h-6 w-6 text-yellow-600" />
              </div>
              <div className="ml-4">
                <p className="text-2xl font-bold">{stats?.availableQRCodes || 0}</p>
                <p className="text-sm text-gray-600">Available</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="p-2 bg-purple-100 rounded-lg">
                <Scan className="h-6 w-6 text-purple-600" />
              </div>
              <div className="ml-4">
                <p className="text-2xl font-bold">{stats?.totalScansToday || 0}</p>
                <p className="text-sm text-gray-600">Scans Today</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* QR Codes Management */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <div>
                  <CardTitle>QR Code Management</CardTitle>
                  <CardDescription>
                    Assign and manage QR codes for customers
                  </CardDescription>
                </div>
                <div className="flex space-x-2">
                  <div className="relative">
                    <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                    <Input
                      placeholder="Search QR codes..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10 w-64"
                    />
                  </div>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {filteredQRCodes.length > 0 ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>QR Code</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Customer</TableHead>
                      <TableHead>Table</TableHead>
                      <TableHead>Assigned</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredQRCodes.map((qrCode) => (
                      <TableRow key={qrCode.id}>
                        <TableCell>
                          <div className="flex items-center space-x-3">
                            <div className="w-10 h-10 border rounded overflow-hidden bg-white p-1">
                              <img
                                src={qrCode.imageUrl}
                                alt={`QR ${qrCode.code}`}
                                className="w-full h-full object-contain"
                              />
                            </div>
                            <div>
                              <div className="font-mono text-sm">{qrCode.code}</div>
                              <div className="text-xs text-gray-600">
                                {qrCode.Business?.name}
                              </div>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant={qrCode.isAssigned ? 'default' : 'secondary'}
                            className={qrCode.isAssigned ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}
                          >
                            <div className="flex items-center space-x-1">
                              {getQRCodeStatusIcon(qrCode)}
                              <span>{qrCode.isAssigned ? 'Assigned' : 'Available'}</span>
                            </div>
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {qrCode.assignedCustomerName ? (
                            <div>
                              <div className="font-medium">{qrCode.assignedCustomerName}</div>
                              <div className="text-sm text-gray-600 flex items-center">
                                <Phone className="h-3 w-3 mr-1" />
                                {qrCode.assignedCustomerPhone}
                              </div>
                            </div>
                          ) : (
                            <span className="text-gray-500 text-sm">Unassigned</span>
                          )}
                        </TableCell>
                        <TableCell>
                          {qrCode.tableNumber ? (
                            <div className="flex items-center">
                              <MapPin className="h-4 w-4 text-gray-400 mr-1" />
                              <span>Table {qrCode.tableNumber}</span>
                            </div>
                          ) : (
                            <span className="text-gray-500 text-sm">-</span>
                          )}
                        </TableCell>
                        <TableCell>
                          {qrCode.assignedAt ? (
                            <div className="text-sm">
                              {formatRelativeTime(qrCode.assignedAt)}
                            </div>
                          ) : (
                            <span className="text-gray-500 text-sm">-</span>
                          )}
                        </TableCell>
                        <TableCell>
                          {qrCode.isAssigned ? (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleUnassignQRCode(qrCode.id)}
                            >
                              <XCircle className="mr-1 h-3 w-3" />
                              Unassign
                            </Button>
                          ) : (
                            <Button
                              size="sm"
                              onClick={() => openAssignDialog(qrCode)}
                            >
                              <User className="mr-1 h-3 w-3" />
                              Assign
                            </Button>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <div className="text-center py-8">
                  <QrCode className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">
                    No QR codes found
                  </h3>
                  <p className="text-sm text-gray-600">
                    {searchTerm
                      ? 'Try adjusting your search term.'
                      : 'QR codes will appear here when they are generated.'}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Recent Sessions */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Recent Scans</CardTitle>
              <CardDescription>
                Latest QR code scan activities
              </CardDescription>
            </CardHeader>
            <CardContent>
              {recentSessions.length > 0 ? (
                <div className="space-y-4">
                  {recentSessions.map((session) => (
                    <div key={session.id} className="flex items-start space-x-3 p-3 border rounded-lg">
                      <div className="p-2 bg-blue-100 rounded-lg">
                        <Scan className="h-4 w-4 text-blue-600" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <p className="font-medium text-sm truncate">
                            {session.QRCode.code}
                          </p>
                          <Badge
                            variant="outline"
                            className={getStatusColor(session.status)}
                          >
                            {session.status}
                          </Badge>
                        </div>
                        {session.customerName && (
                          <p className="text-sm text-gray-600 mt-1">
                            {session.customerName}
                          </p>
                        )}
                        <div className="flex items-center text-xs text-gray-500 mt-1">
                          <Clock className="h-3 w-3 mr-1" />
                          {formatRelativeTime(session.scannedAt)}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-6">
                  <Scan className="mx-auto h-8 w-8 text-gray-400 mb-2" />
                  <p className="text-sm text-gray-600">
                    No recent scan activities
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Quick Stats */}
          <Card>
            <CardHeader>
              <CardTitle>Quick Stats</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Active Sessions</span>
                <span className="font-medium">{stats?.activeSessions || 0}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Avg Session Duration</span>
                <span className="font-medium">{stats?.avgSessionDuration || '0m'}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Scans This Week</span>
                <span className="font-medium">{stats?.totalScansThisWeek || 0}</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Assign QR Code Dialog */}
      <Dialog open={isAssignDialogOpen} onOpenChange={setIsAssignDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Assign QR Code</DialogTitle>
            <DialogDescription>
              Assign QR code {selectedQRCode?.code} to a customer.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="customerName">Customer Name *</Label>
              <Input
                id="customerName"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Enter customer name"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="customerPhone">Phone Number *</Label>
              <Input
                id="customerPhone"
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                placeholder="e.g., 0712345678"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="tableNumber">Table Number (Optional)</Label>
              <Input
                id="tableNumber"
                value={tableNumber}
                onChange={(e) => setTableNumber(e.target.value)}
                placeholder="e.g., 5, A2, VIP-1"
              />
            </div>

            <div className="flex justify-end space-x-3 pt-4">
              <Button
                variant="outline"
                onClick={() => {
                  setIsAssignDialogOpen(false);
                  resetAssignForm();
                }}
              >
                Cancel
              </Button>
              <Button onClick={handleAssignQRCode}>
                <CheckCircle className="mr-2 h-4 w-4" />
                Assign QR Code
              </Button>
            </div>
          </div>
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