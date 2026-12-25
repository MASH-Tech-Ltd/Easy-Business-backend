import { z } from 'zod';
import config from '../../config';

export const autofillOutputLanguageSchema = z.enum(['auto', 'en', 'bn', 'bilingual']);
export type AutofillOutputLanguage = z.infer<typeof autofillOutputLanguageSchema>;

export const autofillRequestSchema = z.object({
  body: z
    .object({
      rawText: z
        .string({ message: 'Product information text is required' })
        .trim()
        .min(400, 'Please provide at least 400 characters of product information')
        .max(
          config.ai.autofillMaxInputChars,
          `Product information must not exceed ${config.ai.autofillMaxInputChars} characters`
        ),
      outputLanguage: autofillOutputLanguageSchema.optional().default('auto'),
    })
    .strict(),
});

export const aiSpecEntrySchema = z
  .object({
    name: z.string().trim().min(1).max(100),
    value: z.string().trim().min(1).max(300),
  })
  .strict();

export const aiSpecGroupSchema = z
  .object({
    group: z.string().trim().min(1).max(100),
    entries: z.array(aiSpecEntrySchema).min(1).max(30),
  })
  .strict();

export const aiAutofillOutputSchema = z
  .object({
    title: z.string().trim().min(1).max(200),
    shortDescription: z.string().trim().max(500).nullable().optional(),
    description: z.string().trim().max(5000).nullable().optional(),
    features: z.array(z.string().trim().min(1).max(200)).max(10).default([]),
    specifications: z.array(aiSpecGroupSchema).max(15).default([]),
    suggestedCategoryId: z.string().trim().max(64).nullable().optional(),
    brand: z.string().trim().max(100).nullable().optional(),
    condition: z.enum(['New', 'Refurbished', 'Used']).nullable().optional(),
    weight: z.string().trim().max(40).nullable().optional(),
    unit: z.string().trim().max(40).nullable().optional(),
  })
  .strict();

export type AiAutofillOutput = z.infer<typeof aiAutofillOutputSchema>;

export const ProductAutofillValidation = {
  autofillRequestSchema,
  aiAutofillOutputSchema,
};
