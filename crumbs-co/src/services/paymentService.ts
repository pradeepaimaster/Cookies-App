import type { PaymentMethod } from '@/types';
import { uid } from '@/lib/utils';

/**
 * ⚠️ UI MOCK ONLY. Receives at most the last 4 digits of a card and never
 * stores anything. Real payments later via Razorpay/Stripe hosted checkout:
 * POST /payments/create-intent → provider UI → POST /payments/verify.
 */
export interface PaymentRequest {
  method: PaymentMethod;
  amount: number;
  /** Only the last four digits, used for the mock failure rule. */
  cardLast4?: string;
}

export class PaymentError extends Error {}

const PROCESSING_MS = 2000;

export const paymentService = {
  async pay(req: PaymentRequest): Promise<{ paymentId: string }> {
    await new Promise((r) => setTimeout(r, PROCESSING_MS));
    if (req.method === 'card' && req.cardLast4 === '0000') {
      throw new PaymentError('Your bank declined this card. (Demo rule: cards ending in 0000 always fail.)');
    }
    return { paymentId: uid('pay') };
  },
};
