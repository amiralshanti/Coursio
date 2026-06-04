import { useState } from 'react';
import api from '@/lib/api';
import toast from 'react-hot-toast';

export function usePayment() {
  const [loading, setLoading] = useState(false);

  /**
   * Initiate PayPal checkout for a course.
   * Returns the PayPal approval URL to redirect the user to.
   */
  const checkoutWithPaypal = async (courseId: string): Promise<string | null> => {
    setLoading(true);
    try {
      const { data } = await api.post(`/payments/checkout/course/${courseId}`);
      if (data.free) {
        toast.success('Enrolled successfully!');
        return null; // already enrolled — no redirect needed
      }
      if (!data.approvalUrl) throw new Error('No PayPal checkout URL returned');
      return data.approvalUrl;
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Checkout failed');
      return null;
    } finally {
      setLoading(false);
    }
  };

  /**
   * Capture a PayPal order after the user approves on PayPal.
   */
  const capturePaypal = async (orderId: string, courseId: string): Promise<boolean> => {
    setLoading(true);
    try {
      await api.post('/payments/paypal/capture', { orderId, courseId });
      toast.success('Payment successful! You are now enrolled.');
      return true;
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Payment capture failed');
      return false;
    } finally {
      setLoading(false);
    }
  };

  return { loading, checkoutWithPaypal, capturePaypal };
}
