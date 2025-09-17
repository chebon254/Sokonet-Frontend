'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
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
import { useAdminStore } from '@/store/admin';
import { formatCurrency, formatRelativeTime, getStatusColor } from '@/lib/utils';
import {
  Shield,
  Users,
  Building,
  DollarSign,
  TrendingUp,
  Search,
  RefreshCw,
  Eye,
  Ban,
  CheckCircle,
  AlertTriangle,
  Activity,
} from 'lucide-react';
import { toast } from 'sonner';

const USER_STATUS_FILTERS = [
  { value: '', label: 'All Users' },
  { value: 'active', label: 'Active' },
  { value: 'inactive', label: 'Inactive' },
  { value: 'suspended', label: 'Suspended' },
];

const BUSINESS_STATUS_FILTERS = [
  { value: '', label: 'All Businesses' },
  { value: 'active', label: 'Active' },
  { value: 'pending', label: 'Pending Review' },
  { value: 'suspended', label: 'Suspended' },
  { value: 'rejected', label: 'Rejected' },
];

export default function AdminDashboard() {
  const {
    users,
    businesses,
    stats,
    systemHealth,
    usersLoading,
    businessesLoading,
    statsLoading,
    fetchUsers,
    fetchBusinesses,
    fetchStats,
    fetchSystemHealth,
    updateUserStatus,
    updateBusinessStatus,
    error,
  } = useAdminStore();

  const [activeTab, setActiveTab] = useState<'overview' | 'users' | 'businesses'>('overview');
  const [userSearchTerm, setUserSearchTerm] = useState('');
  const [businessSearchTerm, setBusinessSearchTerm] = useState('');
  const [userStatusFilter, setUserStatusFilter] = useState('');
  const [businessStatusFilter, setBusinessStatusFilter] = useState('');

  useEffect(() => {
    fetchStats();
    fetchSystemHealth();
    if (activeTab === 'users') {
      fetchUsers({ page: 1, limit: 50 });
    } else if (activeTab === 'businesses') {
      fetchBusinesses({ page: 1, limit: 50 });
    }
  }, [fetchStats, fetchSystemHealth, fetchUsers, fetchBusinesses, activeTab]);

  const handleRefresh = async () => {
    await fetchStats();
    await fetchSystemHealth();
    if (activeTab === 'users') {
      await fetchUsers({ page: 1, limit: 50 });
    } else if (activeTab === 'businesses') {
      await fetchBusinesses({ page: 1, limit: 50 });
    }
    toast.success('Data refreshed');
  };

  const handleUserStatusUpdate = async (userId: number, status: string) => {
    try {
      await updateUserStatus(userId, status);
      toast.success('User status updated successfully');
    } catch (error) {
      // Error handled by store
    }
  };

  const handleBusinessStatusUpdate = async (businessId: number, status: string) => {
    try {
      await updateBusinessStatus(businessId, status);
      toast.success('Business status updated successfully');
    } catch (error) {
      // Error handled by store
    }
  };

  const filteredUsers = users.filter(user => {
    const matchesSearch = !userSearchTerm ||
      user.name?.toLowerCase().includes(userSearchTerm.toLowerCase()) ||
      user.email.toLowerCase().includes(userSearchTerm.toLowerCase()) ||
      user.phone?.includes(userSearchTerm);

    const matchesStatus = !userStatusFilter || user.status === userStatusFilter;

    return matchesSearch && matchesStatus;
  });

  const filteredBusinesses = businesses.filter(business => {
    const matchesSearch = !businessSearchTerm ||
      business.name.toLowerCase().includes(businessSearchTerm.toLowerCase()) ||
      business.email.toLowerCase().includes(businessSearchTerm.toLowerCase()) ||
      business.phone?.includes(businessSearchTerm);

    const matchesStatus = !businessStatusFilter || business.status === businessStatusFilter;

    return matchesSearch && matchesStatus;
  });

  const getHealthStatusColor = (status: string) => {
    switch (status) {
      case 'healthy':
        return 'text-green-600 bg-green-100';
      case 'warning':
        return 'text-yellow-600 bg-yellow-100';
      case 'critical':
        return 'text-red-600 bg-red-100';
      default:
        return 'text-gray-600 bg-gray-100';
    }
  };

  const getHealthStatusIcon = (status: string) => {
    switch (status) {
      case 'healthy':
        return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'warning':
        return <AlertTriangle className="h-4 w-4 text-yellow-600" />;
      case 'critical':
        return <Ban className="h-4 w-4 text-red-600" />;
      default:
        return <Activity className="h-4 w-4 text-gray-600" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
          <p className="text-gray-600 mt-2">
            System overview and management tools.
          </p>
        </div>
        <Button onClick={handleRefresh} disabled={statsLoading}>
          <RefreshCw className={`mr-2 h-4 w-4 ${statsLoading ? 'animate-spin' : ''}`} />
          Refresh
        </Button>
      </div>

      {/* Navigation Tabs */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          {[
            { id: 'overview', label: 'Overview', icon: Shield },
            { id: 'users', label: 'Users', icon: Users },
            { id: 'businesses', label: 'Businesses', icon: Building },
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setActiveTab(id as any)}
              className={`flex items-center space-x-2 py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === id
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{label}</span>
            </button>
          ))}
        </nav>
      </div>

      {/* Overview Tab */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center">
                  <div className="p-2 bg-blue-100 rounded-lg">
                    <Users className="h-6 w-6 text-blue-600" />
                  </div>
                  <div className="ml-4">
                    <p className="text-2xl font-bold">{stats?.totalUsers || 0}</p>
                    <p className="text-sm text-gray-600">Total Users</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center">
                  <div className="p-2 bg-green-100 rounded-lg">
                    <Building className="h-6 w-6 text-green-600" />
                  </div>
                  <div className="ml-4">
                    <p className="text-2xl font-bold">{stats?.totalBusinesses || 0}</p>
                    <p className="text-sm text-gray-600">Businesses</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center">
                  <div className="p-2 bg-yellow-100 rounded-lg">
                    <DollarSign className="h-6 w-6 text-yellow-600" />
                  </div>
                  <div className="ml-4">
                    <p className="text-2xl font-bold">
                      {formatCurrency(stats?.totalRevenue || 0)}
                    </p>
                    <p className="text-sm text-gray-600">Total Revenue</p>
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
                    <p className="text-2xl font-bold">{stats?.totalOrders || 0}</p>
                    <p className="text-sm text-gray-600">Orders</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* System Health */}
          <Card>
            <CardHeader>
              <CardTitle>System Health</CardTitle>
              <CardDescription>
                Real-time system status and performance metrics
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="space-y-4">
                  <h4 className="font-medium">Database</h4>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Status</span>
                    <Badge className={getHealthStatusColor(systemHealth?.database?.status || 'unknown')}>
                      <div className="flex items-center space-x-1">
                        {getHealthStatusIcon(systemHealth?.database?.status || 'unknown')}
                        <span className="capitalize">{systemHealth?.database?.status || 'Unknown'}</span>
                      </div>
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Response Time</span>
                    <span className="text-sm font-medium">
                      {systemHealth?.database?.responseTime || 'N/A'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Connections</span>
                    <span className="text-sm font-medium">
                      {systemHealth?.database?.activeConnections || 0}
                    </span>
                  </div>
                </div>

                <div className="space-y-4">
                  <h4 className="font-medium">API Server</h4>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Status</span>
                    <Badge className={getHealthStatusColor(systemHealth?.api?.status || 'unknown')}>
                      <div className="flex items-center space-x-1">
                        {getHealthStatusIcon(systemHealth?.api?.status || 'unknown')}
                        <span className="capitalize">{systemHealth?.api?.status || 'Unknown'}</span>
                      </div>
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Uptime</span>
                    <span className="text-sm font-medium">
                      {systemHealth?.api?.uptime || 'N/A'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Load</span>
                    <span className="text-sm font-medium">
                      {systemHealth?.api?.cpuUsage || 'N/A'}
                    </span>
                  </div>
                </div>

                <div className="space-y-4">
                  <h4 className="font-medium">Storage</h4>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Status</span>
                    <Badge className={getHealthStatusColor(systemHealth?.storage?.status || 'unknown')}>
                      <div className="flex items-center space-x-1">
                        {getHealthStatusIcon(systemHealth?.storage?.status || 'unknown')}
                        <span className="capitalize">{systemHealth?.storage?.status || 'Unknown'}</span>
                      </div>
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Used Space</span>
                    <span className="text-sm font-medium">
                      {systemHealth?.storage?.usedSpace || 'N/A'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Available</span>
                    <span className="text-sm font-medium">
                      {systemHealth?.storage?.availableSpace || 'N/A'}
                    </span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Recent Activity */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Recent Users</CardTitle>
                <CardDescription>Newly registered users</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {stats?.recentUsers?.slice(0, 5).map((user: any) => (
                    <div key={user.id} className="flex items-center justify-between">
                      <div>
                        <p className="font-medium">{user.name || user.email}</p>
                        <p className="text-sm text-gray-600">{user.email}</p>
                      </div>
                      <div className="text-sm text-gray-500">
                        {formatRelativeTime(user.createdAt)}
                      </div>
                    </div>
                  )) || (
                    <p className="text-sm text-gray-600">No recent users</p>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Pending Reviews</CardTitle>
                <CardDescription>Businesses awaiting approval</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {stats?.pendingBusinesses?.slice(0, 5).map((business: any) => (
                    <div key={business.id} className="flex items-center justify-between">
                      <div>
                        <p className="font-medium">{business.name}</p>
                        <p className="text-sm text-gray-600">{business.email}</p>
                      </div>
                      <div className="text-sm text-gray-500">
                        {formatRelativeTime(business.createdAt)}
                      </div>
                    </div>
                  )) || (
                    <p className="text-sm text-gray-600">No pending reviews</p>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {/* Users Tab */}
      {activeTab === 'users' && (
        <div className="space-y-6">
          {/* Filters */}
          <Card>
            <CardContent className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Search Users</label>
                  <div className="relative">
                    <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                    <Input
                      placeholder="Name, email, or phone..."
                      value={userSearchTerm}
                      onChange={(e) => setUserSearchTerm(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Filter by Status</label>
                  <Select value={userStatusFilter} onValueChange={setUserStatusFilter}>
                    <SelectTrigger>
                      <SelectValue placeholder="All statuses" />
                    </SelectTrigger>
                    <SelectContent>
                      {USER_STATUS_FILTERS.map((filter) => (
                        <SelectItem key={filter.value} value={filter.value}>
                          {filter.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Users Table */}
          <Card>
            <CardHeader>
              <CardTitle>Users Management</CardTitle>
              <CardDescription>Manage system users and their access</CardDescription>
            </CardHeader>
            <CardContent>
              {filteredUsers.length > 0 ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>User</TableHead>
                      <TableHead>Role</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Joined</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredUsers.map((user) => (
                      <TableRow key={user.id}>
                        <TableCell>
                          <div>
                            <div className="font-medium">{user.name || 'No Name'}</div>
                            <div className="text-sm text-gray-600">{user.email}</div>
                            {user.phone && (
                              <div className="text-sm text-gray-500">{user.phone}</div>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className="capitalize">
                            {user.role}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant={user.status === 'active' ? 'default' : 'secondary'}
                            className={getStatusColor(user.status)}
                          >
                            <span className="capitalize">{user.status}</span>
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="text-sm">
                            {formatRelativeTime(user.createdAt)}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex space-x-2">
                            <Select
                              value={user.status}
                              onValueChange={(status) => handleUserStatusUpdate(user.id, status)}
                            >
                              <SelectTrigger className="w-32 h-8">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="active">Active</SelectItem>
                                <SelectItem value="inactive">Inactive</SelectItem>
                                <SelectItem value="suspended">Suspended</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <div className="text-center py-8">
                  <Users className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">
                    No users found
                  </h3>
                  <p className="text-sm text-gray-600">
                    {userSearchTerm || userStatusFilter
                      ? 'Try adjusting your search or filters.'
                      : 'No users have registered yet.'}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {/* Businesses Tab */}
      {activeTab === 'businesses' && (
        <div className="space-y-6">
          {/* Filters */}
          <Card>
            <CardContent className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Search Businesses</label>
                  <div className="relative">
                    <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                    <Input
                      placeholder="Business name, email, or phone..."
                      value={businessSearchTerm}
                      onChange={(e) => setBusinessSearchTerm(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Filter by Status</label>
                  <Select value={businessStatusFilter} onValueChange={setBusinessStatusFilter}>
                    <SelectTrigger>
                      <SelectValue placeholder="All statuses" />
                    </SelectTrigger>
                    <SelectContent>
                      {BUSINESS_STATUS_FILTERS.map((filter) => (
                        <SelectItem key={filter.value} value={filter.value}>
                          {filter.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Businesses Table */}
          <Card>
            <CardHeader>
              <CardTitle>Business Management</CardTitle>
              <CardDescription>Review and manage business registrations</CardDescription>
            </CardHeader>
            <CardContent>
              {filteredBusinesses.length > 0 ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Business</TableHead>
                      <TableHead>Contact</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Registered</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredBusinesses.map((business) => (
                      <TableRow key={business.id}>
                        <TableCell>
                          <div>
                            <div className="font-medium">{business.name}</div>
                            <div className="text-sm text-gray-600">{business.description}</div>
                            {business.address && (
                              <div className="text-sm text-gray-500">{business.address}</div>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div>
                            <div className="text-sm">{business.email}</div>
                            {business.phone && (
                              <div className="text-sm text-gray-600">{business.phone}</div>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant={business.status === 'active' ? 'default' : 'secondary'}
                            className={getStatusColor(business.status)}
                          >
                            <span className="capitalize">{business.status}</span>
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="text-sm">
                            {formatRelativeTime(business.createdAt)}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex space-x-2">
                            <Select
                              value={business.status}
                              onValueChange={(status) => handleBusinessStatusUpdate(business.id, status)}
                            >
                              <SelectTrigger className="w-32 h-8">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="active">Active</SelectItem>
                                <SelectItem value="pending">Pending</SelectItem>
                                <SelectItem value="suspended">Suspended</SelectItem>
                                <SelectItem value="rejected">Rejected</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <div className="text-center py-8">
                  <Building className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">
                    No businesses found
                  </h3>
                  <p className="text-sm text-gray-600">
                    {businessSearchTerm || businessStatusFilter
                      ? 'Try adjusting your search or filters.'
                      : 'No businesses have registered yet.'}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {error && (
        <div className="fixed bottom-4 right-4 bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
          {error}
        </div>
      )}
    </div>
  );
}