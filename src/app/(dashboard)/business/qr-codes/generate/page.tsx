'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { useBusinessStore } from '@/store/business';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { qrGenerateSchema, type QRGenerateFormData } from '@/lib/validations';
import { QR_CODE } from '@/lib/constants';
import {
  QrCode,
  ArrowLeft,
  Zap,
  Loader2,
  CheckCircle,
  Download,
  Printer,
  Users,
  Package,
} from 'lucide-react';
import { toast } from 'sonner';

const QUANTITY_PRESETS = [
  { value: 10, label: '10 QR Codes', description: 'Small restaurant (1-3 tables)' },
  { value: 25, label: '25 QR Codes', description: 'Medium restaurant (4-8 tables)' },
  { value: 50, label: '50 QR Codes', description: 'Large restaurant (9-15 tables)' },
  { value: 100, label: '100 QR Codes', description: 'Enterprise (15+ tables)' },
];

export default function GenerateQRCodesPage() {
  const router = useRouter();
  const { generateQRCodes, generateQRCodesPDF, error } = useBusinessStore();

  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedQRCodes, setGeneratedQRCodes] = useState<any[]>([]);
  const [selectedQuantity, setSelectedQuantity] = useState<number>(10);
  const [showSuccess, setShowSuccess] = useState(false);
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
  } = useForm<QRGenerateFormData>({
    resolver: zodResolver(qrGenerateSchema),
    defaultValues: {
      quantity: 10,
    },
  });

  const quantity = watch('quantity');

  const handleQuantityPresetSelect = (value: number) => {
    setSelectedQuantity(value);
    setValue('quantity', value);
  };

  const handleGenerateQRCodes = async (data: QRGenerateFormData) => {
    try {
      setIsGenerating(true);
      const result = await generateQRCodes(data.quantity);

      setGeneratedQRCodes(result);
      setShowSuccess(true);
      toast.success(`Successfully generated ${data.quantity} QR codes!`);
    } catch (error) {
      // Error handled by store
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDownloadPDF = async () => {
    if (generatedQRCodes.length === 0) return;

    try {
      setIsGeneratingPDF(true);
      const qrCodeIds = generatedQRCodes.map(qr => qr.id);
      const result = await generateQRCodesPDF(qrCodeIds, {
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

      toast.success('PDF downloaded successfully!');
    } catch (error) {
      // Error handled by store
    } finally {
      setIsGeneratingPDF(false);
    }
  };

  const calculateEstimatedCost = (qty: number) => {
    // This is just for display - actual pricing would come from your business logic
    const basePrice = 5; // KES per QR code
    return qty * basePrice;
  };

  if (showSuccess) {
    return (
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center space-x-4">
          <Link href="/dashboard/business/qr-codes">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to QR Codes
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">QR Codes Generated!</h1>
            <p className="text-gray-600 mt-2">
              Successfully created {generatedQRCodes.length} new QR codes.
            </p>
          </div>
        </div>

        {/* Success Message */}
        <Card className="border-green-200 bg-green-50">
          <CardContent className="p-6">
            <div className="flex items-center space-x-4">
              <div className="flex-shrink-0">
                <CheckCircle className="h-12 w-12 text-green-600" />
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-medium text-green-900">
                  QR Codes Generated Successfully!
                </h3>
                <p className="text-green-800 mt-1">
                  {generatedQRCodes.length} QR codes have been created and are ready to use.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="cursor-pointer hover:shadow-lg transition-shadow">
            <CardContent className="p-6" onClick={handleDownloadPDF}>
              <div className="flex items-center space-x-4">
                <div className="p-3 bg-blue-100 rounded-lg">
                  <Download className="h-6 w-6 text-blue-600" />
                </div>
                <div>
                  <h3 className="font-medium">Download PDF</h3>
                  <p className="text-sm text-gray-600">Print-ready QR codes</p>
                  {isGeneratingPDF && (
                    <Loader2 className="h-4 w-4 animate-spin text-blue-600 mt-1" />
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="cursor-pointer hover:shadow-lg transition-shadow">
            <Link href="/dashboard/business/qr-codes">
              <CardContent className="p-6">
                <div className="flex items-center space-x-4">
                  <div className="p-3 bg-green-100 rounded-lg">
                    <QrCode className="h-6 w-6 text-green-600" />
                  </div>
                  <div>
                    <h3 className="font-medium">Manage QR Codes</h3>
                    <p className="text-sm text-gray-600">View and organize codes</p>
                  </div>
                </div>
              </CardContent>
            </Link>
          </Card>

          <Card className="cursor-pointer hover:shadow-lg transition-shadow">
            <CardContent className="p-6" onClick={() => setShowSuccess(false)}>
              <div className="flex items-center space-x-4">
                <div className="p-3 bg-purple-100 rounded-lg">
                  <Zap className="h-6 w-6 text-purple-600" />
                </div>
                <div>
                  <h3 className="font-medium">Generate More</h3>
                  <p className="text-sm text-gray-600">Create additional codes</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Generated QR Codes Preview */}
        <Card>
          <CardHeader>
            <CardTitle>Generated QR Codes Preview</CardTitle>
            <CardDescription>
              Your new QR codes are ready for distribution and use.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-4">
              {generatedQRCodes.slice(0, 16).map((qrCode) => (
                <div key={qrCode.id} className="text-center">
                  <div className="w-20 h-20 border rounded-lg overflow-hidden bg-white p-1 mx-auto">
                    <img
                      src={qrCode.imageUrl}
                      alt={`QR Code ${qrCode.code}`}
                      className="w-full h-full object-contain"
                    />
                  </div>
                  <p className="text-xs text-gray-600 mt-2 font-mono">
                    {qrCode.code}
                  </p>
                </div>
              ))}
              {generatedQRCodes.length > 16 && (
                <div className="col-span-2 sm:col-span-4 md:col-span-6 lg:col-span-8 text-center py-4">
                  <p className="text-sm text-gray-600">
                    ... and {generatedQRCodes.length - 16} more QR codes
                  </p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center space-x-4">
        <Link href="/dashboard/business/qr-codes">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to QR Codes
          </Button>
        </Link>
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Generate QR Codes</h1>
          <p className="text-gray-600 mt-2">
            Create QR codes for your restaurant tables and ordering stations.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Form */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Select Quantity</CardTitle>
              <CardDescription>
                Choose how many QR codes you need for your restaurant.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Preset Options */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {QUANTITY_PRESETS.map((preset) => (
                  <Card
                    key={preset.value}
                    className={`cursor-pointer transition-all ${
                      selectedQuantity === preset.value
                        ? 'border-blue-500 bg-blue-50'
                        : 'hover:border-gray-400'
                    }`}
                    onClick={() => handleQuantityPresetSelect(preset.value)}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <h3 className="font-medium">{preset.label}</h3>
                          <p className="text-sm text-gray-600 mt-1">
                            {preset.description}
                          </p>
                        </div>
                        {selectedQuantity === preset.value && (
                          <CheckCircle className="h-5 w-5 text-blue-600" />
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              {/* Custom Quantity */}
              <div className="border-t pt-6">
                <form onSubmit={handleSubmit(handleGenerateQRCodes)} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="quantity">Custom Quantity</Label>
                    <Input
                      id="quantity"
                      type="number"
                      min={QR_CODE.MIN_BULK_GENERATE}
                      max={QR_CODE.MAX_BULK_GENERATE}
                      placeholder="Enter custom quantity"
                      {...register('quantity', { valueAsNumber: true })}
                      className={errors.quantity ? 'border-red-500' : ''}
                    />
                    <p className="text-xs text-gray-500">
                      Min: {QR_CODE.MIN_BULK_GENERATE}, Max: {QR_CODE.MAX_BULK_GENERATE}
                    </p>
                    {errors.quantity && (
                      <p className="text-sm text-red-600">{errors.quantity.message}</p>
                    )}
                  </div>

                  <Button
                    type="submit"
                    className="w-full"
                    disabled={isGenerating || !quantity || quantity < 1}
                  >
                    {isGenerating ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Generating QR Codes...
                      </>
                    ) : (
                      <>
                        <Zap className="mr-2 h-4 w-4" />
                        Generate {quantity || 0} QR Codes
                      </>
                    )}
                  </Button>
                </form>
              </div>
            </CardContent>
          </Card>

          {/* Features */}
          <Card>
            <CardHeader>
              <CardTitle>QR Code Features</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-green-100 rounded-lg">
                    <Package className="h-5 w-5 text-green-600" />
                  </div>
                  <div>
                    <p className="text-sm font-medium">High Quality</p>
                    <p className="text-xs text-gray-600">300 DPI print-ready</p>
                  </div>
                </div>

                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-blue-100 rounded-lg">
                    <Users className="h-5 w-5 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-sm font-medium">User Tracking</p>
                    <p className="text-xs text-gray-600">Assignable to customers</p>
                  </div>
                </div>

                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-purple-100 rounded-lg">
                    <Printer className="h-5 w-5 text-purple-600" />
                  </div>
                  <div>
                    <p className="text-sm font-medium">Printable PDF</p>
                    <p className="text-xs text-gray-600">Ready-to-print layout</p>
                  </div>
                </div>

                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-orange-100 rounded-lg">
                    <QrCode className="h-5 w-5 text-orange-600" />
                  </div>
                  <div>
                    <p className="text-sm font-medium">Unique Codes</p>
                    <p className="text-xs text-gray-600">Each code is unique</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Order Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between items-center">
                <span>Quantity:</span>
                <Badge variant="outline">{quantity || 0} QR Codes</Badge>
              </div>

              <div className="flex justify-between items-center">
                <span>Estimated Cost:</span>
                <span className="font-medium">
                  KES {calculateEstimatedCost(quantity || 0)}
                </span>
              </div>

              <div className="border-t pt-4">
                <div className="space-y-2 text-sm text-gray-600">
                  <p>✓ High-quality QR code images</p>
                  <p>✓ Print-ready PDF download</p>
                  <p>✓ User assignment capability</p>
                  <p>✓ Order tracking integration</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-blue-200 bg-blue-50">
            <CardContent className="p-4">
              <div className="flex items-start space-x-3">
                <QrCode className="h-5 w-5 text-blue-600 mt-0.5" />
                <div>
                  <h3 className="text-sm font-medium text-blue-900">
                    How QR Codes Work
                  </h3>
                  <p className="text-sm text-blue-800 mt-1">
                    Customers scan the QR code to access your menu and place orders directly from their phones.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {error && (
        <div className="fixed bottom-4 right-4 bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
          {error}
        </div>
      )}
    </div>
  );
}