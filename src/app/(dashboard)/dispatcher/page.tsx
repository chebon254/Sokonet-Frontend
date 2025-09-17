'use client';

import { useEffect, useState } from 'react';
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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { useDispatcherStore } from '@/store/dispatcher';
import { formatCurrency, formatRelativeTime, getStatusColor } from '@/lib/utils';
import {
  Truck,
  Package,
  Clock,
  CheckCircle,
  Search,
  RefreshCw,
  Users,
  MapPin,
  Phone,
  AlertTriangle,
} from 'lucide-react';
import { toast } from 'sonner';

const DELIVERY_STATUS_FILTERS = [
  { value: '', label: 'All Deliveries' },
  { value: 'pending', label: 'Pending' },
  { value: 'assigned', label: 'Assigned' },
  { value: 'in_transit', label: 'In Transit' },
  { value: 'delivered', label: 'Delivered' },
  { value: 'cancelled', label: 'Cancelled' },
];

export default function DispatcherDashboard() {
  const {
    deliveries,
    drivers,
    stats,
    deliveriesLoading,
    driversLoading,
    fetchDeliveries,
    fetchDrivers,
    fetchStats,
    assignDelivery,
    updateDeliveryStatus,
    error,
  } = useDispatcherStore();

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [selectedDriver, setSelectedDriver] = useState<string>('');

  useEffect(() => {
    fetchDeliveries({ page: 1, limit: 50 });
    fetchDrivers();
    fetchStats();
  }, [fetchDeliveries, fetchDrivers, fetchStats]);

  const handleRefresh = async () => {
    await fetchDeliveries({ page: 1, limit: 50 });
    await fetchDrivers();
    await fetchStats();
    toast.success('Data refreshed');
  };

  const handleAssignDelivery = async (deliveryId: number, driverId: number) => {
    try {
      await assignDelivery(deliveryId, driverId);
      toast.success('Delivery assigned successfully');
    } catch (error) {
      // Error handled by store
    }
  };

  const handleStatusUpdate = async (deliveryId: number, status: string) => {
    try {
      await updateDeliveryStatus(deliveryId, status);
      toast.success('Status updated successfully');
    } catch (error) {
      // Error handled by store
    }
  };

  const filteredDeliveries = deliveries.filter(delivery => {
    const matchesSearch = !searchTerm ||
      delivery.Order.orderNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      delivery.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      delivery.customerPhone.includes(searchTerm);

    const matchesStatus = !statusFilter || delivery.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const getDeliveryStatusIcon = (status: string) => {
    switch (status) {
      case 'pending':
        return <Clock className="h-4 w-4 text-yellow-600" />;
      case 'assigned':
        return <Users className="h-4 w-4 text-blue-600" />;
      case 'in_transit':
        return <Truck className="h-4 w-4 text-purple-600" />;
      case 'delivered':
        return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'cancelled':
        return <AlertTriangle className="h-4 w-4 text-red-600" />;
      default:
        return <Package className="h-4 w-4 text-gray-600" />;
    }
  };

  const availableDrivers = drivers.filter(driver => driver.status === 'available');

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Dispatcher Dashboard</h1>
          <p className="text-gray-600 mt-2">
            Manage deliveries and coordinate with drivers.
          </p>
        </div>
        <Button onClick={handleRefresh} disabled={deliveriesLoading}>
          <RefreshCw className={`mr-2 h-4 w-4 ${deliveriesLoading ? 'animate-spin' : ''}`} />
          Refresh
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="p-2 bg-yellow-100 rounded-lg">
                <Clock className="h-6 w-6 text-yellow-600" />
              </div>
              <div className="ml-4">
                <p className="text-2xl font-bold">{stats?.pendingDeliveries || 0}</p>
                <p className="text-sm text-gray-600">Pending</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Truck className="h-6 w-6 text-blue-600" />
              </div>
              <div className="ml-4">
                <p className="text-2xl font-bold">{stats?.activeDeliveries || 0}</p>
                <p className="text-sm text-gray-600">In Transit</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="p-2 bg-green-100 rounded-lg">
                <CheckCircle className="h-6 w-6 text-green-600" />
              </div>
              <div className="ml-4">
                <p className="text-2xl font-bold">{stats?.completedToday || 0}</p>
                <p className="text-sm text-gray-600">Completed Today</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="p-2 bg-purple-100 rounded-lg">
                <Users className="h-6 w-6 text-purple-600" />
              </div>
              <div className="ml-4">
                <p className="text-2xl font-bold">{availableDrivers.length}</p>
                <p className="text-sm text-gray-600">Available Drivers</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label>Search Deliveries</Label>
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Order number, customer name, or phone..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Filter by Status</Label>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="All statuses" />
                </SelectTrigger>
                <SelectContent>
                  {DELIVERY_STATUS_FILTERS.map((filter) => (
                    <SelectItem key={filter.value} value={filter.value}>
                      {filter.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Quick Assign Driver</Label>
              <Select value={selectedDriver} onValueChange={setSelectedDriver}>
                <SelectTrigger>
                  <SelectValue placeholder="Select driver" />
                </SelectTrigger>
                <SelectContent>
                  {availableDrivers.map((driver) => (
                    <SelectItem key={driver.id} value={driver.id.toString()}>
                      {driver.name} - {driver.vehicleType}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Deliveries Table */}
      <Card>
        <CardHeader>
          <CardTitle>Delivery Queue</CardTitle>
          <CardDescription>
            Manage and track all delivery orders
          </CardDescription>
        </CardHeader>
        <CardContent>
          {filteredDeliveries.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Order</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead>Location</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Driver</TableHead>
                  <TableHead>Time</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredDeliveries.map((delivery) => (
                  <TableRow key={delivery.id}>
                    <TableCell>
                      <div className="font-medium">
                        #{delivery.Order.orderNumber}
                      </div>
                      <div className="text-sm text-gray-600">
                        {delivery.Order.Business.name}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="font-medium">{delivery.customerName}</div>
                      <div className="text-sm text-gray-600 flex items-center">
                        <Phone className="h-3 w-3 mr-1" />
                        {delivery.customerPhone}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-start space-x-1">
                        <MapPin className="h-4 w-4 text-gray-400 mt-0.5" />
                        <div className="text-sm">
                          <div>{delivery.deliveryAddress}</div>
                          {delivery.deliveryNotes && (
                            <div className="text-gray-600 text-xs mt-1">
                              Note: {delivery.deliveryNotes}
                            </div>
                          )}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="font-medium">
                        {formatCurrency(delivery.Order.totalAmount)}
                      </div>
                      <div className="text-sm text-gray-600">
                        Fee: {formatCurrency(delivery.deliveryFee)}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={delivery.status === 'delivered' ? 'default' : 'secondary'}
                        className={getStatusColor(delivery.status)}
                      >
                        <div className="flex items-center space-x-1">
                          {getDeliveryStatusIcon(delivery.status)}
                          <span className="capitalize">{delivery.status}</span>
                        </div>
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {delivery.Driver ? (
                        <div>
                          <div className="font-medium">{delivery.Driver.name}</div>
                          <div className="text-sm text-gray-600">
                            {delivery.Driver.vehicleType}
                          </div>
                        </div>
                      ) : (
                        <span className="text-gray-500 text-sm">Unassigned</span>
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="text-sm">
                        <div>Created: {formatRelativeTime(delivery.createdAt)}</div>
                        {delivery.estimatedDeliveryTime && (
                          <div className="text-gray-600">
                            ETA: {formatRelativeTime(delivery.estimatedDeliveryTime)}
                          </div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col space-y-1">
                        {delivery.status === 'pending' && (
                          <>
                            <Select
                              onValueChange={(driverId) => {
                                if (driverId) {
                                  handleAssignDelivery(delivery.id, parseInt(driverId));
                                }
                              }}
                            >
                              <SelectTrigger className="w-32 h-8 text-xs">
                                <SelectValue placeholder="Assign" />
                              </SelectTrigger>
                              <SelectContent>
                                {availableDrivers.map((driver) => (
                                  <SelectItem key={driver.id} value={driver.id.toString()}>
                                    {driver.name}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </>
                        )}

                        {delivery.status === 'assigned' && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleStatusUpdate(delivery.id, 'in_transit')}
                            className="w-32 h-8 text-xs"
                          >
                            Start Delivery
                          </Button>
                        )}

                        {delivery.status === 'in_transit' && (
                          <Button
                            size="sm"
                            variant="default"
                            onClick={() => handleStatusUpdate(delivery.id, 'delivered')}
                            className="w-32 h-8 text-xs"
                          >
                            Mark Delivered
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <div className="text-center py-8">
              <Truck className="mx-auto h-12 w-12 text-gray-400 mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                No deliveries found
              </h3>
              <p className="text-sm text-gray-600">
                {statusFilter || searchTerm
                  ? 'Try adjusting your filters to see more results.'
                  : 'All caught up! No pending deliveries at the moment.'}
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {error && (
        <div className="fixed bottom-4 right-4 bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
          {error}
        </div>
      )}
    </div>
  );
}