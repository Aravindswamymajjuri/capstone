import { z } from 'zod';

const addressSchema = z.object({
  line: z.string().min(1),
  village: z.string().min(1),
  district: z.string().optional(),
  pincode: z.string().regex(/^\d{6}$/, 'Pincode must be 6 digits'),
});

export const familyCreateSchema = z.object({
  name: z.string().min(1),
  address: addressSchema,
});

export const memberCreateSchema = z.object({
  name: z.string().min(1),
  dob: z.coerce.date(),
  gender: z.enum(['male', 'female', 'other']),
  phone: z.string().optional(),
  address: addressSchema,
  income: z.coerce.number().min(0).optional(),
  caste: z.string().optional(),
  aadharLast4: z.string().regex(/^\d{4}$/).optional(),
  userId: z.string().optional(), // link to a citizen login
  family: z.string().optional(), // household grouping
  relation: z.enum(['head', 'spouse', 'son', 'daughter', 'parent', 'other']).optional(),
});

export const memberUpdateSchema = memberCreateSchema.partial();

const ruleSchema = z.object({
  field: z.string(),
  op: z.enum(['lte', 'gte', 'eq', 'in']),
  value: z.any(),
  label: z.string().optional(),
});

export const schemeSchema = z.object({
  name: z.string().min(1),
  description: z.string().min(1),
  isActive: z.boolean().optional(),
  requiredDocuments: z.array(z.string()).optional(),
  eligibility: z.array(ruleSchema).optional(),
  benefit: z.string().optional(),
});
export const schemeUpdateSchema = schemeSchema.partial();

export const applicationCreateSchema = z.object({ schemeId: z.string().min(1) });
export const reviewSchema = z.object({
  status: z.enum(['under_review', 'forwarded']),
  remarks: z.string().optional(),
});
export const decisionSchema = z.object({
  status: z.enum(['approved', 'rejected']),
  remarks: z.string().optional(),
});
export const certificateSchema = z.object({
  memberId: z.string().min(1),
  type: z.enum(['income', 'residence', 'birth']),
});
export const userCreateSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  role: z.enum(['admin', 'staff']),
});
export const userUpdateSchema = z.object({
  isActive: z.boolean().optional(),
  password: z.string().min(8).optional(),
});
export const aiAskSchema = z.object({ message: z.string().min(1).max(2000), schemeId: z.string().optional() });
export const aiQuerySchema = z.object({ prompt: z.string().min(1).max(2000) });
