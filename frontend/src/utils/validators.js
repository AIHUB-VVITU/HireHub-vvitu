import { z } from 'zod';

// Email validator
export const emailSchema = z
  .string()
  .min(1, 'Email is required')
  .email('Invalid email address');

// Password validator
export const passwordSchema = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
  .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
  .regex(/[0-9]/, 'Password must contain at least one number');

// Phone validator
export const phoneSchema = z
  .string()
  .min(10, 'Phone number must be 10 digits')
  .max(10, 'Phone number must be 10 digits')
  .regex(/^[0-9]+$/, 'Phone number must contain only digits');

// Roll number validator
export const rollNumberSchema = z
  .string()
  .min(1, 'Roll number is required')
  .regex(/^[A-Z0-9]+$/, 'Roll number must contain only uppercase letters and numbers');

// CGPA validator
export const cgpaSchema = z
  .number()
  .min(0, 'CGPA must be at least 0')
  .max(10, 'CGPA must be at most 10');

// File size validator (in bytes)
export const validateFileSize = (file, maxSizeMB) => {
  const maxSizeBytes = maxSizeMB * 1024 * 1024;
  return file.size <= maxSizeBytes;
};

// File type validator
export const validateFileType = (file, allowedTypes) => {
  return allowedTypes.includes(file.type);
};

// Login Form Schema
export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, 'Password is required')
});

// Signup Form Schema
export const signupSchema = z.object({
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().min(1, 'Last name is required'),
  email: emailSchema,
  phone: phoneSchema,
  rollNumber: rollNumberSchema,
  branch: z.string().min(1, 'Branch is required'),
  password: passwordSchema,
  confirmPassword: z.string().min(1, 'Please confirm your password')
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ['confirmPassword']
});

// Profile Update Schema

export const profileUpdateSchema = z.object({
  firstName: z.string().optional(),
  lastName: z.string().optional(),
  phone: z.string().optional(),
  gender: z
    .string({ required_error: 'Gender is required' })
    .min(1, 'Gender is required')
    .refine((value) => ['Male', 'Female', 'Other'].includes(value), {
      message: 'Select Male, Female, or Other',
    }),
  counselorId: z.string().optional(),

  branch: z.string().optional(),
  section: z.string().optional(),
  year: z.string().optional(),
  cgpa: z.number().optional(),
  backlogs: z.number().optional(),

  skills: z.array(z.string()).optional(),

  address: z
    .object({
      line1: z.string().optional(),
      line2: z.string().optional(),
      landmark: z.string().optional(),
      city: z.string().optional(),
      district: z.string().optional(),
      state: z.string().optional(),
      pincode: z.string().regex(/^[0-9]{6}$/, 'PIN code must be 6 digits').optional(),
      country: z.string().optional()
    })
    .optional(),

  socialLinks: z
    .object({
      linkedin: z
        .string()
        .regex(/^[A-Za-z0-9._-]{0,100}$/, 'Use LinkedIn username only (no full URL)')
        .optional()
        .or(z.literal('')),
      github: z
        .string()
        .regex(/^[A-Za-z0-9._-]{0,100}$/, 'Use GitHub username only (no full URL)')
        .optional()
        .or(z.literal('')),
      portfolio: z
        .string()
        .max(200, 'Portfolio site is too long')
        .optional()
        .or(z.literal('')),
      twitter: z
        .string()
        .regex(/^[A-Za-z0-9._-]{0,100}$/, 'Use X/Twitter username only (no full URL)')
        .optional()
        .or(z.literal('')),
      leetcode: z
        .string()
        .regex(/^[A-Za-z0-9._-]{0,100}$/, 'Use LeetCode username only (no full URL)')
        .optional()
        .or(z.literal('')),
      youtube: z
        .string()
        .regex(/^[A-Za-z0-9._@-]{0,100}$/, 'Use YouTube @handle only (no full URL)')
        .optional()
        .or(z.literal('')),
    })
    .optional()

  ,parentDetails: z
    .object({
      name: z.string().optional(),
      email: z.string().email('Invalid parent email').optional().or(z.literal('')),
      phone: z.string().regex(/^[0-9]{10}$/, 'Phone number must be 10 digits').optional().or(z.literal('')),
      relation: z.string().optional(),
    })
    .optional()

  ,education: z
    .object({
      tenth: z
        .object({
          board: z.string().optional(),
          school: z.string().optional(),
          year: z.union([z.string(), z.number()]).optional(),
          percentage: z.union([z.string(), z.number()]).optional(),
          imageUrl: z.string().optional(),
        })
        .optional(),
      twelfth: z
        .object({
          board: z.string().optional(),
          school: z.string().optional(),
          year: z.union([z.string(), z.number()]).optional(),
          percentage: z.union([z.string(), z.number()]).optional(),
          stream: z.string().optional(),
          imageUrl: z.string().optional(),
        })
        .optional(),
      graduation: z
        .object({
          college: z.string().optional(),
          branch: z.string().optional(),
          startYear: z.union([z.string(), z.number()]).optional(),
          expectedGraduation: z.union([z.string(), z.number()]).optional(),
          currentCgpa: z.union([z.string(), z.number()]).optional(),
          semesterGrades: z.array(z.union([z.string(), z.number()])).optional(),
          totalBacklogs: z.union([z.string(), z.number()]).optional(),
          clearedBacklogs: z.union([z.string(), z.number()]).optional(),
          activeBacklogs: z.union([z.string(), z.number()]).optional(),
          imageUrl: z.string().optional(),
        })
        .optional(),
    })
    .optional()
});


// Change Password Schema
export const changePasswordSchema = z.object({
  oldPassword: z.string().min(1, 'Current password is required'),
  newPassword: passwordSchema,
  confirmPassword: z.string().min(1, 'Please confirm your password')
}).refine((data) => data.newPassword === data.confirmPassword, {
  message: "Passwords don't match",
  path: ['confirmPassword']
}).refine((data) => data.oldPassword !== data.newPassword, {
  message: "New password must be different from old password",
  path: ['newPassword']
});

// Document Upload Schema
export const documentUploadSchema = z.object({
  type: z.string().min(1, 'Document type is required'),
  title: z.string().min(1, 'Document title is required'),
  file: z.any().refine((file) => file !== null, 'Please select a file')
});

// Helper function to format Zod errors
export const formatZodErrors = (errors) => {
  const formatted = {};
  errors.forEach((error) => {
    const path = error.path.join('.');
    formatted[path] = error.message;
  });
  return formatted;
};

// Validate email format
export const isValidEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

// Validate phone format
export const isValidPhone = (phone) => {
  const phoneRegex = /^[0-9]{10}$/;
  return phoneRegex.test(phone);
};

// Validate CGPA
export const isValidCGPA = (cgpa) => {
  const cgpaNum = parseFloat(cgpa);
  return !isNaN(cgpaNum) && cgpaNum >= 0 && cgpaNum <= 10;
};

// Sanitize string input
export const sanitizeInput = (input) => {
  if (typeof input !== 'string') return input;
  return input.trim().replace(/[<>]/g, '');
};

// Validate URL
export const isValidURL = (url) => {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
};
