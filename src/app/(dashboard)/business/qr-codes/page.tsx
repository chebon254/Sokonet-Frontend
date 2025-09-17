'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Checkbox } from '@/components/ui/checkbox';
import { useBusinessStore } from '@/store/business';
import { formatRelativeTime } from '@/lib/utils';
import { QRCode } from '@/types';
import {
  QrCode,
  Plus,
  Search,
  Download,
  User,
  MoreVertical,
  Eye,
  FileText,
  Printer,
  Loader2,
  CheckSquare,
  Square,
} from 'lucide-react';
import { toast } from 'sonner';
import { debounce } from '@/lib/utils';
import { useCallback } from 'react';

export default function QRCodesPage() {
  const {
    qrCodes,
    qrCodesLoading,
    qrCodesPagination,
    fetchQRCodes,
    assignQRCode,
    generateQRCodesPDF,
    error,
  } = useBusinessStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [assignmentFilter, setAssignmentFilter] = useState('');
  const [selectedQRCodes, setSelectedQRCodes] = useState<number[]>([]);
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);
  const [isAssignDialogOpen, setIsAssignDialogOpen] = useState(false);
  const [assigningQRCode, setAssigningQRCode] = useState<QRCode | null>(null);
  const [userIdToAssign, setUserIdToAssign] = useState('');

  // Debounced search function
  const debouncedFetchQRCodes = useCallback(
    debounce((filters: any) => {
      fetchQRCodes(filters);
    }, 500),
    [fetchQRCodes]
  );

  useEffect(() => {
    fetchQRCodes({ page: 1, limit: 20 });
  }, [fetchQRCodes]);

  useEffect(() => {
    const filters: any = {
      page: 1,
      limit: 20,
    };

    if (searchQuery.trim()) {
      filters.search = searchQuery.trim();
    }

    if (statusFilter) {
      filters.isActive = statusFilter === 'active';
    }

    if (assignmentFilter) {
      filters.isAssigned = assignmentFilter === 'assigned';
    }

    debouncedFetchQRCodes(filters);
  }, [searchQuery, statusFilter, assignmentFilter, debouncedFetchQRCodes]);

  const handleSelectQRCode = (qrCodeId: number, checked: boolean) => {
    if (checked) {
      setSelectedQRCodes([...selectedQRCodes, qrCodeId]);
    } else {
      setSelectedQRCodes(selectedQRCodes.filter(id => id !== qrCodeId));
    }
  };

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedQRCodes(qrCodes.map(qr => qr.id));
    } else {
      setSelectedQRCodes([]);
    }
  };

  const handleGeneratePDF = async () => {
    if (selectedQRCodes.length === 0) {
      toast.error('Please select QR codes to generate PDF');
      return;
    }

    try {
      setIsGeneratingPDF(true);
      const result = await generateQRCodesPDF(selectedQRCodes, {
        codesPerRow: 4,
        includeCodeText: true,
        includeBusinessHeader: true,
      });

      // Download the PDF
      const link = document.createElement('a');
      link.href = result.pdfUrl;
      link.download = result.filename || 'qr-codes.pdf';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      toast.success(`PDF generated with ${selectedQRCodes.length} QR codes`);
      setSelectedQRCodes([]);
    } catch (error) {
      // Error handled by store
    } finally {
      setIsGeneratingPDF(false);
    }
  };

  const handleAssignQRCode = async () => {
    if (!assigningQRCode || !userIdToAssign.trim()) return;

    try {
      await assignQRCode(assigningQRCode.id, parseInt(userIdToAssign));
      toast.success('QR code assigned successfully');
      setIsAssignDialogOpen(false);
      setAssigningQRCode(null);
      setUserIdToAssign('');
    } catch (error) {
      // Error handled by store
    }
  };

  const openAssignDialog = (qrCode: QRCode) => {
    setAssigningQRCode(qrCode);
    setIsAssignDialogOpen(true);
  };

  const clearFilters = () => {
    setSearchQuery('');
    setStatusFilter('');
    setAssignmentFilter('');
  };

  const hasFilters = searchQuery || statusFilter || assignmentFilter;

  if (qrCodesLoading) {
    return (
      <div className="space-y-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-64 mb-4"></div>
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
          <h1 className="text-3xl font-bold text-gray-900">QR Code Management</h1>
          <p className="text-gray-600 mt-2">
            Generate, manage, and track QR codes for your restaurant tables.
          </p>
        </div>
        <div className="flex space-x-3">
          {selectedQRCodes.length > 0 && (
            <Button
              onClick={handleGeneratePDF}
              disabled={isGeneratingPDF}
              variant="outline"
            >
              {isGeneratingPDF ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Generating PDF...
                </>
              ) : (
                <>
                  <Download className="mr-2 h-4 w-4" />
                  Download PDF ({selectedQRCodes.length})
                </>
              )}
            </Button>
          )}
          <Link href="/dashboard/business/qr-codes/generate">
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Generate QR Codes
            </Button>
          </Link>
        </div>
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
                <p className="text-2xl font-bold">{qrCodes.length}</p>
                <p className="text-sm text-gray-600">Total QR Codes</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="p-2 bg-green-100 rounded-lg">
                <User className="h-6 w-6 text-green-600" />
              </div>
              <div className="ml-4">
                <p className="text-2xl font-bold">
                  {qrCodes.filter(qr => qr.isAssigned).length}
                </p>
                <p className="text-sm text-gray-600">Assigned</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="p-2 bg-orange-100 rounded-lg">
                <QrCode className="h-6 w-6 text-orange-600" />
              </div>
              <div className="ml-4">
                <p className="text-2xl font-bold">
                  {qrCodes.filter(qr => !qr.isAssigned).length}
                </p>
                <p className="text-sm text-gray-600">Unassigned</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="p-2 bg-purple-100 rounded-lg">
                <Printer className="h-6 w-6 text-purple-600" />
              </div>
              <div className="ml-4">
                <p className="text-2xl font-bold">
                  {qrCodes.filter(qr => qr.isPrinted).length}
                </p>
                <p className="text-sm text-gray-600">Printed</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Filters</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Search QR codes..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            <div className="w-full md:w-48">
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="All Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">All Status</SelectItem>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="inactive">Inactive</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="w-full md:w-48">
              <Select value={assignmentFilter} onValueChange={setAssignmentFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="Assignment" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">All QR Codes</SelectItem>
                  <SelectItem value="assigned">Assigned</SelectItem>
                  <SelectItem value="unassigned">Unassigned</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {hasFilters && (
              <Button variant="outline" onClick={clearFilters}>
                Clear
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* QR Codes Table */}
      {qrCodes.length > 0 ? (
        <Card>
          <CardHeader>
            <div className="flex justify-between items-center">
              <CardTitle>
                QR Codes ({qrCodesPagination.total} total)
              </CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-12">
                    <Checkbox
                      checked={selectedQRCodes.length === qrCodes.length}
                      onCheckedChange={handleSelectAll}
                    />
                  </TableHead>
                  <TableHead>QR Code</TableHead>
                  <TableHead>Code</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Assignment</TableHead>
                  <TableHead>Created</TableHead>
                  <TableHead className="w-16">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {qrCodes.map((qrCode) => (
                  <TableRow key={qrCode.id}>
                    <TableCell>
                      <Checkbox
                        checked={selectedQRCodes.includes(qrCode.id)}
                        onCheckedChange={(checked) => handleSelectQRCode(qrCode.id, checked as boolean)}
                      />
                    </TableCell>
                    <TableCell>
                      <div className="w-16 h-16 border rounded-lg overflow-hidden bg-white p-1">
                        <img
                          src={qrCode.imageUrl}
                          alt={`QR Code ${qrCode.code}`}
                          className="w-full h-full object-contain"
                        />
                      </div>
                    </TableCell>
                    <TableCell>
                      <div>
                        <div className="font-mono text-sm font-medium">
                          {qrCode.code}
                        </div>
                        <div className="text-xs text-gray-500">
                          ID: {qrCode.id}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="space-y-1">
                        <Badge variant={qrCode.isActive ? 'default' : 'secondary'}>
                          {qrCode.isActive ? 'Active' : 'Inactive'}
                        </Badge>
                        {qrCode.isPrinted && (
                          <Badge variant="outline" className="block">
                            <Printer className="w-3 h-3 mr-1" />
                            Printed
                          </Badge>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      {qrCode.isAssigned ? (
                        <div>
                          <div className="flex items-center space-x-2">
                            <Badge variant="default">Assigned</Badge>
                          </div>
                          {qrCode.User && (
                            <div className="text-xs text-gray-600 mt-1">
                              {qrCode.User.name}
                            </div>
                          )}
                          {qrCode.assignedAt && (
                            <div className="text-xs text-gray-500">
                              {formatRelativeTime(qrCode.assignedAt)}
                            </div>
                          )}
                        </div>
                      ) : (
                        <Badge variant="secondary">Unassigned</Badge>
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="text-sm text-gray-600">
                        {formatRelativeTime(qrCode.createdAt)}
                      </div>
                    </TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm">
                            <MoreVertical className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem asChild>
                            <a
                              href={qrCode.imageUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              <Eye className="mr-2 h-4 w-4" />
                              View QR Code
                            </a>
                          </DropdownMenuItem>
                          <DropdownMenuItem asChild>
                            <a
                              href={qrCode.imageUrl}
                              download={`qr-code-${qrCode.code}.png`}
                            >
                              <Download className="mr-2 h-4 w-4" />
                              Download Image
                            </a>
                          </DropdownMenuItem>
                          {!qrCode.isAssigned && (
                            <DropdownMenuItem
                              onClick={() => openAssignDialog(qrCode)}
                            >
                              <User className="mr-2 h-4 w-4" />
                              Assign to User
                            </DropdownMenuItem>
                          )}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>

            {/* Pagination */}
            {qrCodesPagination.total > qrCodesPagination.limit && (
              <div className="flex items-center justify-between pt-4">
                <p className="text-sm text-gray-600">
                  Showing {qrCodes.length} of {qrCodesPagination.total} QR codes
                </p>
                <div className="flex space-x-2">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={qrCodesPagination.page <= 1}
                    onClick={() => fetchQRCodes({
                      page: qrCodesPagination.page - 1,
                      limit: qrCodesPagination.limit
                    })}
                  >
                    Previous
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={qrCodesPagination.page >= qrCodesPagination.total}
                    onClick={() => fetchQRCodes({
                      page: qrCodesPagination.page + 1,
                      limit: qrCodesPagination.limit
                    })}
                  >
                    Next
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <QrCode className="h-16 w-16 text-gray-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              {hasFilters ? 'No QR codes found' : 'No QR codes yet'}
            </h3>
            <p className="text-sm text-gray-600 mb-4 text-center max-w-md">
              {hasFilters
                ? 'Try adjusting your search criteria or filters.'
                : 'Generate your first batch of QR codes to get started with table ordering.'}
            </p>
            {!hasFilters ? (
              <Link href="/dashboard/business/qr-codes/generate">
                <Button>
                  <Plus className="mr-2 h-4 w-4" />
                  Generate QR Codes
                </Button>
              </Link>
            ) : (
              <Button onClick={clearFilters} variant="outline">
                Clear Filters
              </Button>
            )}
          </CardContent>
        </Card>
      )}

      {/* Assign QR Code Dialog */}
      <Dialog open={isAssignDialogOpen} onOpenChange={setIsAssignDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Assign QR Code</DialogTitle>
            <DialogDescription>
              Assign QR code "{assigningQRCode?.code}" to a user by entering their User ID.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">User ID</label>
              <Input
                type="number"
                placeholder="Enter user ID"
                value={userIdToAssign}
                onChange={(e) => setUserIdToAssign(e.target.value)}
              />
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setIsAssignDialogOpen(false);
                setAssigningQRCode(null);
                setUserIdToAssign('');
              }}
            >
              Cancel
            </Button>
            <Button
              onClick={handleAssignQRCode}
              disabled={!userIdToAssign.trim()}
            >
              Assign QR Code
            </Button>
          </DialogFooter>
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