import test, { after, afterEach, before } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import mongoose, { Types } from 'mongoose';
import dotenv from 'dotenv';
import path from 'node:path';
import jwt from 'jsonwebtoken';

dotenv.config({ path: path.resolve(__dirname, '../.env') });

import app from '../src/app';
import config from '../src/config';
import { Tenant } from '../src/modules/tenant/tenant.model';
import { User } from '../src/modules/auth/auth.model';
import { Category } from '../src/modules/category/category.model';
import { Subscription } from '../src/modules/subscription/subscription.model';
import { Addon } from '../src/modules/addon/addon.model';
import { Product } from '../src/modules/product/product.model';
import { ProductService } from '../src/modules/product/product.service';
import { AiUsage } from '../src/modules/product/aiUsage.model';
import {
  ProductAutofillService,
  clearAutofillCacheForTesting,
} from '../src/modules/product/productAutofill.service';
import { ProductAutofillValidation } from '../src/modules/product/productAutofill.validation';
import { setGeminiClientForTesting } from '../src/services/ai/gemini.service';

const tenantA = new Types.ObjectId();
const tenantB = new Types.ObjectId();
const userA = new Types.ObjectId();
const userB = new Types.ObjectId();
let categoryA: any;
let categoryB: any;
let server: http.Server;
let baseUrl = '';
let tokenA = '';

before(async () => {
  const uri = process.env.DATABASE_URL || process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/masheco_test';
  await mongoose.connect(uri);

  const ts = Date.now();
  await User.create([
    {
      _id: userA,
      name: 'Merchant A',
      email: `merchant-ai-a-${ts}@example.com`,
      password: 'HashedPassword123!',
      role: 'tenant_admin',
      tenantId: tenantA,
    },
    {
      _id: userB,
      name: 'Merchant B',
      email: `merchant-ai-b-${ts}@example.com`,
      password: 'HashedPassword123!',
      role: 'tenant_admin',
      tenantId: tenantB,
    },
  ]);

  await Tenant.create([
    {
      _id: tenantA,
      name: 'AI Test Store A',
      slug: `ai-test-a-${ts}`,
      ownerId: userA,
      status: 'active',
    },
    {
      _id: tenantB,
      name: 'AI Test Store B',
      slug: `ai-test-b-${ts}`,
      ownerId: userB,
      status: 'active',
    },
  ]);

  const aiAddon = await Addon.findOneAndUpdate(
    { slug: 'ai_product_autofill' },
    {
      $setOnInsert: {
        name: 'AI Product Autofill',
        slug: 'ai_product_autofill',
        description: 'AI Product Autofill test addon',
        price: 149,
        billingCycle: 'monthly',
        defaultLimit: config.ai.autofillDailyLimit,
        isActive: true,
      },
    },
    { upsert: true, new: true }
  );

  const futureEnd = new Date(Date.now() + 30 * 86400000);
  await Subscription.create([
    {
      tenantId: tenantA,
      status: 'active',
      startDate: new Date(),
      endDate: futureEnd,
      billingCycle: 'monthly',
      amount: 0,
      purchasedAddons: [
        {
          addonId: aiAddon._id,
          limit: config.ai.autofillDailyLimit,
          used: 0,
          isActive: true,
          status: 'active',
        },
      ],
    },
    {
      tenantId: tenantB,
      status: 'active',
      startDate: new Date(),
      endDate: futureEnd,
      billingCycle: 'monthly',
      amount: 0,
      purchasedAddons: [
        {
          addonId: aiAddon._id,
          limit: config.ai.autofillDailyLimit,
          used: 0,
          isActive: true,
          status: 'active',
        },
      ],
    },
  ]);

  categoryA = await Category.create({
    name: `Motor Controllers ${ts}`,
    tenantId: tenantA,
    status: 'ACTIVE',
  });

  categoryB = await Category.create({
    name: `Secret Tenant B Category ${ts}`,
    tenantId: tenantB,
    status: 'ACTIVE',
  });

  tokenA = jwt.sign(
    {
      _id: String(userA),
      userId: String(userA),
      role: 'tenant_admin',
      tenantId: String(tenantA),
    },
    config.jwt.accessSecret,
    { expiresIn: '1h' }
  );

  await new Promise<void>((resolve) => {
    server = app.listen(0, '127.0.0.1', () => {
      const addr = server.address() as { port: number };
      baseUrl = `http://127.0.0.1:${addr.port}`;
      resolve();
    });
  });
});

afterEach(async () => {
  setGeminiClientForTesting(null);
  clearAutofillCacheForTesting();
  await AiUsage.deleteMany({ tenantId: { $in: [tenantA, tenantB] } });
});

after(async () => {
  await Promise.all([
    AiUsage.deleteMany({ tenantId: { $in: [tenantA, tenantB] } }),
    Product.deleteMany({ tenantId: { $in: [tenantA, tenantB] } }),
    Category.deleteMany({ tenantId: { $in: [tenantA, tenantB] } }),
    Subscription.deleteMany({ tenantId: { $in: [tenantA, tenantB] } }),
    Tenant.deleteMany({ _id: { $in: [tenantA, tenantB] } }),
    User.deleteMany({ _id: { $in: [userA, userB] } }),
  ]);
  await new Promise<void>((resolve) => server.close(() => resolve()));
  await mongoose.disconnect();
});

test('1. Successful AI generation with dynamic specifications and valid tenant category', async () => {
  setGeminiClientForTesting({
    models: {
      generateContent: async () => ({
        text: JSON.stringify({
          title: '1S Brushless Motor Controller & Fan Driver Board',
          shortDescription: 'Compact 1S brushless motor controller with 6-level speed control and USB-C charging.',
          description: 'Designed for 1S Li-ion/LiPo powered brushless motors and fans with 2.8V low-voltage and overload protection.',
          features: [
            '3V–5V input voltage range',
            'Approx. 3A Max output current (15W max)',
            '6-Level speed control',
            'USB Type-C charging port',
          ],
          specifications: [
            {
              group: 'Electrical Specifications',
              entries: [
                { name: 'Input Voltage', value: '3V–5V' },
                { name: 'Output Current', value: 'Approx. 3A Max' },
                { name: 'Maximum Power', value: '15W' },
              ],
            },
            {
              group: 'Battery & Protection',
              entries: [
                { name: 'Battery Support', value: '1S Li-ion / LiPo' },
                { name: 'Charging Port', value: 'USB Type-C' },
                { name: 'Speed Control', value: '6-Level' },
                { name: 'Low Voltage Protection', value: '2.8V' },
                { name: 'Overload Protection', value: 'Supported' },
              ],
            },
          ],
          suggestedCategoryId: String(categoryA._id),
          brand: null,
          condition: null,
        }),
      }),
    },
  });

  const result = await ProductAutofillService.autofillProduct(
    String(tenantA),
    'Product Name: 1S Brushless Motor Controller & Fan Driver Board\nInput Voltage: 3V–5V\nOutput Current: Approx. 3A Max\nMaximum Power: 15W'
  );

  assert.equal(result.autofill.title, '1S Brushless Motor Controller & Fan Driver Board');
  assert.equal(result.autofill.specifications.length, 2);
  assert.equal(result.autofill.specifications[0].entries.length, 3);
  assert.equal(result.autofill.specifications[1].entries.length, 5);
  assert.equal(result.autofill.suggestedCategoryId, String(categoryA._id));
  assert.equal(result.autofill.brand, null);
  assert.equal(result.autofill.condition, null);
  assert.equal(result.usage.used, 1);
  assert.equal(result.usage.remaining, config.ai.autofillDailyLimit - 1);
});

test('2. Missing API key returns 503 without leaking credentials', async () => {
  const originalKey = config.ai.geminiApiKey;
  (config.ai as { geminiApiKey: string }).geminiApiKey = '';
  try {
    await assert.rejects(
      () => ProductAutofillService.autofillProduct(String(tenantA), 'Product Name: USB-C Fan Driver 15W'),
      (err: any) => err.statusCode === 503
    );
  } finally {
    (config.ai as { geminiApiKey: string }).geminiApiKey = originalKey;
  }
});

test('3. Input validation rejects short, oversized, or unexpected fields', async () => {
  const shortRes = ProductAutofillValidation.autofillRequestSchema.safeParse({
    body: { rawText: 'short' },
  });
  assert.equal(shortRes.success, false);

  const extraFieldRes = ProductAutofillValidation.autofillRequestSchema.safeParse({
    body: { rawText: 'Valid product description text', adminOverride: true },
  });
  assert.equal(extraFieldRes.success, false);

  const longRes = ProductAutofillValidation.autofillRequestSchema.safeParse({
    body: { rawText: 'x'.repeat(config.ai.autofillMaxInputChars + 1) },
  });
  assert.equal(longRes.success, false);
});

test('4. Malformed JSON and unexpected AI output fields are rejected with 502', async () => {
  setGeminiClientForTesting({
    models: {
      generateContent: async () => ({ text: '{not valid json' }),
    },
  });

  await assert.rejects(
    () => ProductAutofillService.autofillProduct(String(tenantA), 'Product Name: Brushless Driver Board'),
    (err: any) => err.statusCode === 502
  );

  // Unexpected privileged field (e.g. price / isAuthentic) in AI response
  setGeminiClientForTesting({
    models: {
      generateContent: async () => ({
        text: JSON.stringify({
          title: 'Motor Controller',
          features: [],
          specifications: [],
          discountedPrice: 1,
          isAuthentic: true,
        }),
      }),
    },
  });

  await assert.rejects(
    () => ProductAutofillService.autofillProduct(String(tenantA), 'Product Name: Brushless Driver Board 2'),
    (err: any) => err.statusCode === 502
  );
});

test('5. Missing optional fields and cross-tenant category isolation', async () => {
  setGeminiClientForTesting({
    models: {
      generateContent: async () => ({
        text: JSON.stringify({
          title: 'Minimal Product',
          features: [],
          specifications: [
            { group: 'General', entries: [{ name: 'Voltage', value: '5V' }] },
          ],
          // AI attempts to return Tenant B's category ID
          suggestedCategoryId: String(categoryB._id),
        }),
      }),
    },
  });

  const result = await ProductAutofillService.autofillProduct(
    String(tenantA),
    'Minimal Product 5V input voltage'
  );

  assert.equal(result.autofill.title, 'Minimal Product');
  assert.equal(result.autofill.shortDescription, null);
  assert.equal(result.autofill.description, null);
  assert.equal(result.autofill.brand, null);
  assert.equal(result.autofill.condition, null);
  // Cross-tenant category MUST be stripped to null
  assert.equal(result.autofill.suggestedCategoryId, null);
});

test('6. Daily usage limit enforcement and tenant isolation', async () => {
  const today = new Date().toISOString().slice(0, 10);
  await AiUsage.create({
    tenantId: tenantA,
    dateKey: today,
    count: config.ai.autofillDailyLimit,
  });

  // Tenant A is blocked
  await assert.rejects(
    () => ProductAutofillService.autofillProduct(String(tenantA), 'Product Name: Test Limit Product'),
    (err: any) => err.statusCode === 429
  );

  // Tenant B is unaffected
  setGeminiClientForTesting({
    models: {
      generateContent: async () => ({
        text: JSON.stringify({
          title: 'Tenant B Product',
          features: ['5V USB-C'],
          specifications: [],
          suggestedCategoryId: String(categoryB._id),
        }),
      }),
    },
  });
  const resB = await ProductAutofillService.autofillProduct(String(tenantB), 'Tenant B Product 5V USB-C');
  assert.equal(resB.autofill.title, 'Tenant B Product');
  assert.equal(resB.usage.used, 1);
});

test('7. Gemini quota exhaustion (429), timeout (504), and API failure (502)', async () => {
  setGeminiClientForTesting({
    models: {
      generateContent: async () => {
        const err: any = new Error('RESOURCE_EXHAUSTED: quota exceeded');
        err.status = 429;
        throw err;
      },
    },
  });
  await assert.rejects(
    () => ProductAutofillService.autofillProduct(String(tenantA), 'Product Name: Quota Test Item'),
    (err: any) => err.statusCode === 429
  );

  setGeminiClientForTesting({
    models: {
      generateContent: async () => {
        const err: any = new Error('The operation was aborted due to timeout');
        err.name = 'AbortError';
        throw err;
      },
    },
  });
  await assert.rejects(
    () => ProductAutofillService.autofillProduct(String(tenantA), 'Product Name: Timeout Test Item'),
    (err: any) => err.statusCode === 504
  );

  setGeminiClientForTesting({
    models: {
      generateContent: async () => {
        throw new Error('Internal secret upstream stack trace');
      },
    },
  });
  await assert.rejects(
    () => ProductAutofillService.autofillProduct(String(tenantA), 'Product Name: Failure Test Item'),
    (err: any) => err.statusCode === 502 && !String(err.message).includes('secret')
  );
});

test('8. HTTP endpoint auth, content-type, and rate-limit enforcement', async () => {
  // Unauthorized
  const unauthRes = await fetch(`${baseUrl}/api/v1/products/ai-autofill`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ rawText: 'Product Name: Unauthorized test' }),
  });
  assert.equal(unauthRes.status, 401);

  // Wrong Content-Type
  const wrongTypeRes = await fetch(`${baseUrl}/api/v1/products/ai-autofill`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${tokenA}`,
      'Content-Type': 'text/plain',
    },
    body: 'Product Name: Plain text body',
  });
  assert.equal(wrongTypeRes.status, 415);

  // Rate-limit enforcement (10 req / 5 min)
  setGeminiClientForTesting({
    models: {
      generateContent: async () => ({
        text: JSON.stringify({
          title: 'Rate Limit Test Product',
          features: [],
          specifications: [],
        }),
      }),
    },
  });

  let saw429 = false;
  for (let i = 0; i < 12; i++) {
    const r = await fetch(`${baseUrl}/api/v1/products/ai-autofill`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${tokenA}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ rawText: `Product Name: Rate Limit Test Item #${i}` }),
    });
    if (r.status === 429) {
      saw429 = true;
      break;
    }
  }
  assert.equal(saw429, true);
});

test('9. Existing product creation and update compatibility with AI-generated fields', async () => {
  const created = await ProductService.createProduct({
    tenantId: tenantA,
    title: '1S Brushless Motor Controller & Fan Driver Board',
    shortDescription: 'Compact 1S brushless motor driver.',
    description: 'Supports 1S Li-ion/LiPo with 6-level speed control.',
    features: ['6-Level speed control', 'USB Type-C'],
    specifications: [
      {
        group: 'Electrical Specifications',
        entries: [
          { name: 'Input Voltage', value: '3V–5V' },
          { name: 'Maximum Power', value: '15W' },
        ],
      },
    ],
    categoryId: categoryA._id,
    originalPrice: 450,
    discountedPrice: 390,
    saveAmount: 60,
    condition: 'New',
    status: 'ACTIVE',
    stock: 25,
  });

  assert.equal(created.title, '1S Brushless Motor Controller & Fan Driver Board');
  assert.equal(created.specifications?.length, 1);
  assert.equal(created.specifications?.[0].entries.length, 2);

  const updated = await ProductService.updateProduct(String(created._id), String(tenantA), {
    shortDescription: 'Updated short description after merchant review.',
  });
  assert.equal(updated?.shortDescription, 'Updated short description after merchant review.');
});
