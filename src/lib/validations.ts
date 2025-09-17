import { z } from 'zod';
import { VALIDATION_PATTERNS } from './constants';

// Common validation rules
const emailSchema = z
  .string()
  .min(1, 'Email is required')
  .email('Please enter a valid email address');

const phoneSchema = z
  .string()
  .min(1, 'Phone number is required')
  .regex(VALIDATION_PATTERNS.PHONE, 'Please enter a valid Kenyan phone number');

const passwordSchema = z
  .string()
  .min(8, 'Password must be at least 8 characters long')
  .regex(
    VALIDATION_PATTERNS.PASSWORD,
    'Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character'
  );

const nameSchema = z
  .string()
  .min(2, 'Name must be at least 2 characters long')
  .max(100, 'Name must be less than 100 characters');

// Authentication Schemas
export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, 'Password is required'),
});

export const businessRegistrationSchema = z
  .object({
    businessType: z.enum(['company', 'individual', 'group'], {
      required_error: 'Please select a business type',
    }),
    businessName: z
      .string()
      .min(2, 'Business name must be at least 2 characters long')
      .max(100, 'Business name must be less than 100 characters'),
    email: emailSchema,
    phone: phoneSchema,
    password: passwordSchema,
    confirmPassword: z.string().min(1, 'Please confirm your password'),
    address: z.string().optional(),
    agreeToTerms: z.boolean().refine((val) => val === true, {
      message: 'You must agree to the terms and conditions',
    }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ['confirmPassword'],
  });

export const userRegistrationSchema = z
  .object({
    name: nameSchema,
    email: emailSchema,
    phone: phoneSchema,
    password: passwordSchema,
    confirmPassword: z.string().min(1, 'Please confirm your password'),
    agreeToTerms: z.boolean().refine((val) => val === true, {
      message: 'You must agree to the terms and conditions',
    }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ['confirmPassword'],
  });

export const forgotPasswordSchema = z.object({
  email: emailSchema,
});

export const resetPasswordSchema = z
  .object({
    password: passwordSchema,
    confirmPassword: z.string().min(1, 'Please confirm your password'),
    token: z.string().min(1, 'Reset token is required'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ['confirmPassword'],
  });

export const emailVerificationSchema = z.object({
  token: z.string().min(1, 'Verification code is required'),
});

// Profile Schemas
export const businessProfileSchema = z.object({
  name: nameSchema,
  email: emailSchema,
  phone: phoneSchema.optional(),
  address: z.string().optional(),
  description: z.string().max(500, 'Description must be less than 500 characters').optional(),
});

export const userProfileSchema = z.object({
  name: nameSchema,
  email: emailSchema,
  phone: phoneSchema.optional(),
});

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Current password is required'),
    newPassword: passwordSchema,
    confirmPassword: z.string().min(1, 'Please confirm your new password'),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords don't match",
    path: ['confirmPassword'],
  });

// Product Schemas
export const categorySchema = z.object({
  name: z
    .string()
    .min(2, 'Category name must be at least 2 characters long')
    .max(50, 'Category name must be less than 50 characters'),
  description: z
    .string()
    .max(200, 'Description must be less than 200 characters')
    .optional(),
  isActive: z.boolean().default(true),
});

export const productSchema = z.object({
  name: z
    .string()
    .min(2, 'Product name must be at least 2 characters long')
    .max(100, 'Product name must be less than 100 characters'),
  description: z
    .string()
    .max(500, 'Description must be less than 500 characters')
    .optional(),
  price: z
    .number()
    .min(1, 'Price must be greater than 0')
    .max(1000000, 'Price must be less than KES 10,000'), // Price in cents, so max 10,000 KES
  stock: z
    .number()
    .int('Stock must be a whole number')
    .min(0, 'Stock cannot be negative')
    .max(10000, 'Stock must be less than 10,000'),
  categoryId: z.number().int().min(1, 'Please select a category'),
  sku: z
    .string()
    .max(50, 'SKU must be less than 50 characters')
    .optional(),
  isActive: z.boolean().default(true),
});

export const stockUpdateSchema = z.object({
  stock: z
    .number()
    .int('Stock must be a whole number')
    .min(0, 'Stock cannot be negative')
    .max(10000, 'Stock must be less than 10,000'),
});

// Order Schemas
export const orderItemSchema = z.object({
  productId: z.number().int().min(1, 'Product ID is required'),
  quantity: z
    .number()
    .int('Quantity must be a whole number')
    .min(1, 'Quantity must be at least 1')
    .max(100, 'Quantity cannot exceed 100'),
  price: z.number().min(0).optional(),
});

export const orderSchema = z.object({
  items: z
    .array(orderItemSchema)
    .min(1, 'At least one item is required')
    .max(20, 'Cannot order more than 20 different items'),
  qrCodeId: z.number().int().min(1, 'QR code is required'),
  paymentMethod: z.enum(['wallet', 'card', 'mpesa']).default('wallet'),
  deliveryAddress: z
    .string()
    .max(200, 'Delivery address must be less than 200 characters')
    .optional(),
  notes: z
    .string()
    .max(300, 'Notes must be less than 300 characters')
    .optional(),
});

export const orderStatusUpdateSchema = z.object({
  status: z.enum(['pending', 'confirmed', 'preparing', 'ready', 'delivered', 'cancelled'], {
    required_error: 'Status is required',
  }),
});

export const orderCancelSchema = z.object({
  reason: z
    .string()
    .min(10, 'Cancellation reason must be at least 10 characters')
    .max(300, 'Reason must be less than 300 characters'),
});

// QR Code Schemas
export const qrGenerateSchema = z.object({
  quantity: z
    .number()
    .int('Quantity must be a whole number')
    .min(1, 'Must generate at least 1 QR code')
    .max(100, 'Cannot generate more than 100 QR codes at once'),
});

export const qrAssignSchema = z.object({
  userId: z.number().int().min(1, 'User ID is required'),
});

export const qrPDFSchema = z.object({
  qrCodeIds: z
    .array(z.number().int())
    .min(1, 'At least one QR code is required')
    .max(50, 'Cannot generate PDF for more than 50 QR codes'),
  codesPerRow: z
    .number()
    .int()
    .min(1, 'At least 1 code per row')
    .max(6, 'Maximum 6 codes per row')
    .default(4),
  includeCodeText: z.boolean().default(true),
  includeBusinessHeader: z.boolean().default(true),
});

// Payment Schemas
export const paymentInitiateSchema = z.object({
  orderId: z.number().int().min(1, 'Order ID is required'),
});

export const walletTopUpSchema = z.object({
  amount: z
    .number()
    .min(100, 'Minimum top-up amount is KES 1') // Amount in cents
    .max(50000000, 'Maximum top-up amount is KES 500,000'), // 500,000 KES in cents
});

export const refundSchema = z.object({
  transactionId: z.number().int().min(1, 'Transaction ID is required'),
  amount: z.number().min(1, 'Refund amount must be greater than 0'),
  reason: z
    .string()
    .min(10, 'Refund reason must be at least 10 characters')
    .max(300, 'Reason must be less than 300 characters'),
});

// Staff Schemas
export const staffCreateSchema = z.object({
  name: nameSchema,
  email: emailSchema,
  phone: phoneSchema,
  role: z.enum(['dispatcher', 'scanner'], {
    required_error: 'Please select a staff role',
  }),
  password: passwordSchema.optional(), // Optional if auto-generated
});

export const staffUpdateSchema = z.object({
  name: nameSchema.optional(),
  email: emailSchema.optional(),
  phone: phoneSchema.optional(),
  isActive: z.boolean().optional(),
});

// File Upload Schemas
export const fileUploadSchema = z.object({
  category: z
    .string()
    .max(50, 'Category must be less than 50 characters')
    .default('general'),
  subfolder: z
    .string()
    .max(100, 'Subfolder must be less than 100 characters')
    .optional(),
});

// Search and Filter Schemas
export const paginationSchema = z.object({
  page: z.number().int().min(1).default(1),
  limit: z.number().int().min(1).max(100).default(20),
});

export const searchSchema = z.object({
  search: z.string().max(100, 'Search term must be less than 100 characters').optional(),
  ...paginationSchema.shape,
});

export const dateRangeSchema = z.object({
  startDate: z.string().datetime().optional(),
  endDate: z.string().datetime().optional(),
});

export const productFiltersSchema = z.object({
  ...searchSchema.shape,
  categoryId: z.number().int().min(1).optional(),
  isActive: z.boolean().optional(),
});

export const orderFiltersSchema = z.object({
  ...paginationSchema.shape,
  status: z.enum(['pending', 'confirmed', 'preparing', 'ready', 'delivered', 'cancelled']).optional(),
  paymentStatus: z.enum(['pending', 'paid', 'failed', 'refunded']).optional(),
  ...dateRangeSchema.shape,
  userId: z.number().int().min(1).optional(),
  dispatcherId: z.number().int().min(1).optional(),
});

export const qrFiltersSchema = z.object({
  ...searchSchema.shape,
  isActive: z.boolean().optional(),
  isAssigned: z.boolean().optional(),
  isPrinted: z.boolean().optional(),
});

export const transactionFiltersSchema = z.object({
  ...paginationSchema.shape,
  type: z.enum(['purchase', 'refund', 'topup']).optional(),
  status: z.enum(['pending', 'paid', 'failed', 'refunded']).optional(),
  paymentMethod: z.string().max(20).optional(),
  ...dateRangeSchema.shape,
});

// Export types for use in components
export type LoginFormData = z.infer<typeof loginSchema>;
export type BusinessRegistrationFormData = z.infer<typeof businessRegistrationSchema>;
export type UserRegistrationFormData = z.infer<typeof userRegistrationSchema>;
export type ProductFormData = z.infer<typeof productSchema>;
export type CategoryFormData = z.infer<typeof categorySchema>;
export type OrderFormData = z.infer<typeof orderSchema>;
export type QRGenerateFormData = z.infer<typeof qrGenerateSchema>;
export type WalletTopUpFormData = z.infer<typeof walletTopUpSchema>;
export type StaffCreateFormData = z.infer<typeof staffCreateSchema>;

// Validation helper functions
export const validateEmail = (email: string): boolean => {
  return VALIDATION_PATTERNS.EMAIL.test(email);
};

export const validatePhone = (phone: string): boolean => {
  return VALIDATION_PATTERNS.PHONE.test(phone);
};

export const validatePassword = (password: string): boolean => {
  return VALIDATION_PATTERNS.PASSWORD.test(password) && password.length >= 8;
};

// Form validation utilities
export const getFieldError = (
  errors: any,
  fieldName: string
): string | undefined => {
  const error = errors[fieldName];
  return error?.message || error;
};

export const hasFieldError = (errors: any, fieldName: string): boolean => {
  return !!errors[fieldName];
};