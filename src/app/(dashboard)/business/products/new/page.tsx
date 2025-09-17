'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { FileUpload } from '@/components/common/FileUpload';
import { useBusinessStore } from '@/store/business';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { productSchema, type ProductFormData } from '@/lib/validations';
import { formatCurrency } from '@/lib/utils';
import {
  Package,
  ArrowLeft,
  Save,
  Loader2,
  Image,
  DollarSign,
  Hash,
  Info,
} from 'lucide-react';
import { toast } from 'sonner';

export default function NewProductPage() {
  const router = useRouter();
  const {
    categories,
    createProduct,
    fetchCategories,
    error,
  } = useBusinessStore();

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploadedImage, setUploadedImage] = useState<string>('');
  const [priceDisplay, setPriceDisplay] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
    reset,
  } = useForm<ProductFormData>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      name: '',
      description: '',
      price: 0,
      stock: 0,
      categoryId: 0,
      sku: '',
      isActive: true,
    },
  });

  const isActive = watch('isActive');
  const price = watch('price');

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  useEffect(() => {
    // Update price display when price changes
    if (price > 0) {
      setPriceDisplay(formatCurrency(price));
    } else {
      setPriceDisplay('');
    }
  }, [price]);

  const handleCreateProduct = async (data: ProductFormData) => {
    if (categories.length === 0) {
      toast.error('Please create at least one category first');
      return;
    }

    try {
      setIsSubmitting(true);

      const productData = {
        ...data,
        // Convert price to cents for API
        price: Math.round(data.price * 100),
        ...(uploadedImage && { image: uploadedImage }),
      };

      await createProduct(productData as any);

      toast.success('Product created successfully');
      router.push('/dashboard/business/products');
    } catch (error) {
      // Error handled by store
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleImageUpload = (fileUrl: string, filename: string) => {
    setUploadedImage(fileUrl);
    toast.success(`Image ${filename} uploaded successfully`);
  };

  const handlePriceChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseFloat(e.target.value);
    if (isNaN(value) || value < 0) {
      setValue('price', 0);
    } else {
      setValue('price', value);
    }
  };

  const generateSKU = () => {
    const name = watch('name');
    if (name) {
      const sku = name
        .toUpperCase()
        .replace(/[^A-Z0-9]/g, '')
        .slice(0, 6) +
        Date.now().toString().slice(-4);
      setValue('sku', sku);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Link href="/dashboard/business/products">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Products
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Add New Product</h1>
            <p className="text-gray-600 mt-2">
              Create a new product for your menu.
            </p>
          </div>
        </div>
      </div>

      {/* Main Form */}
      <form onSubmit={handleSubmit(handleCreateProduct)} className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Details */}
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Basic Information</CardTitle>
                <CardDescription>
                  Enter the basic details of your product.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Product Name *</Label>
                  <Input
                    id="name"
                    placeholder="e.g., Margherita Pizza, Chicken Burger"
                    {...register('name')}
                    className={errors.name ? 'border-red-500' : ''}
                  />
                  {errors.name && (
                    <p className="text-sm text-red-600">{errors.name.message}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    placeholder="Describe your product, ingredients, or special features..."
                    className="resize-none"
                    rows={4}
                    {...register('description')}
                  />
                  {errors.description && (
                    <p className="text-sm text-red-600">{errors.description.message}</p>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="price">Price (KES) *</Label>
                    <div className="relative">
                      <DollarSign className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                      <Input
                        id="price"
                        type="number"
                        step="0.01"
                        min="0"
                        placeholder="0.00"
                        {...register('price', { valueAsNumber: true })}
                        onChange={handlePriceChange}
                        className={`pl-10 ${errors.price ? 'border-red-500' : ''}`}
                      />
                    </div>
                    {priceDisplay && (
                      <p className="text-sm text-gray-600">Display: {priceDisplay}</p>
                    )}
                    {errors.price && (
                      <p className="text-sm text-red-600">{errors.price.message}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="stock">Initial Stock *</Label>
                    <Input
                      id="stock"
                      type="number"
                      min="0"
                      placeholder="0"
                      {...register('stock', { valueAsNumber: true })}
                      className={errors.stock ? 'border-red-500' : ''}
                    />
                    {errors.stock && (
                      <p className="text-sm text-red-600">{errors.stock.message}</p>
                    )}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="categoryId">Category *</Label>
                  <Select onValueChange={(value) => setValue('categoryId', parseInt(value))}>
                    <SelectTrigger className={errors.categoryId ? 'border-red-500' : ''}>
                      <SelectValue placeholder="Select a category" />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.length > 0 ? (
                        categories.map((category) => (
                          <SelectItem key={category.id} value={category.id.toString()}>
                            {category.name}
                          </SelectItem>
                        ))
                      ) : (
                        <div className="p-2 text-sm text-gray-500">
                          No categories available.{' '}
                          <Link href="/dashboard/business/categories" className="text-blue-600 hover:underline">
                            Create one first
                          </Link>
                        </div>
                      )}
                    </SelectContent>
                  </Select>
                  {errors.categoryId && (
                    <p className="text-sm text-red-600">{errors.categoryId.message}</p>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Additional Details</CardTitle>
                <CardDescription>
                  Optional fields to help with inventory management.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="sku">SKU (Stock Keeping Unit)</Label>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={generateSKU}
                    >
                      <Hash className="mr-2 h-4 w-4" />
                      Generate
                    </Button>
                  </div>
                  <Input
                    id="sku"
                    placeholder="e.g., PIZZA001, BURGER002"
                    {...register('sku')}
                    className={errors.sku ? 'border-red-500' : ''}
                  />
                  <p className="text-xs text-gray-500">
                    Unique identifier for inventory tracking
                  </p>
                  {errors.sku && (
                    <p className="text-sm text-red-600">{errors.sku.message}</p>
                  )}
                </div>

                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="isActive"
                    checked={isActive}
                    onCheckedChange={(checked) => setValue('isActive', checked as boolean)}
                  />
                  <Label htmlFor="isActive" className="text-sm">
                    Active (visible to customers)
                  </Label>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Product Image</CardTitle>
                <CardDescription>
                  Upload an appetizing image of your product.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <FileUpload
                  onUpload={handleImageUpload}
                  accept={['image/*']}
                  maxFiles={1}
                  category="products"
                  placeholder="Upload product image"
                />
                {uploadedImage && (
                  <div className="mt-4">
                    <img
                      src={uploadedImage}
                      alt="Product preview"
                      className="w-full h-48 object-cover rounded-lg border"
                    />
                  </div>
                )}
              </CardContent>
            </Card>

            {categories.length === 0 && (
              <Card className="border-yellow-200 bg-yellow-50">
                <CardContent className="p-4">
                  <div className="flex items-start space-x-3">
                    <Info className="h-5 w-5 text-yellow-600 mt-0.5" />
                    <div>
                      <h3 className="text-sm font-medium text-yellow-800">
                        No Categories Available
                      </h3>
                      <p className="text-sm text-yellow-700 mt-1">
                        Create at least one category before adding products.
                      </p>
                      <Link href="/dashboard/business/categories">
                        <Button size="sm" className="mt-2">
                          Create Category
                        </Button>
                      </Link>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>

        {/* Form Actions */}
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <Link href="/dashboard/business/products">
                <Button type="button" variant="outline" disabled={isSubmitting}>
                  Cancel
                </Button>
              </Link>

              <div className="flex space-x-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setValue('isActive', false);
                    handleSubmit(handleCreateProduct)();
                  }}
                  disabled={isSubmitting || categories.length === 0}
                >
                  Save as Draft
                </Button>
                <Button
                  type="submit"
                  disabled={isSubmitting || categories.length === 0}
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Creating Product...
                    </>
                  ) : (
                    <>
                      <Save className="mr-2 h-4 w-4" />
                      Create Product
                    </>
                  )}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </form>

      {error && (
        <div className="fixed bottom-4 right-4 bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
          {error}
        </div>
      )}
    </div>
  );
}