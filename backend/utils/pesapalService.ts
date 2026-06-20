interface PaymentInitData {
  merchantReference: string;
  amount: number;
  currency: string;
  description: string;
  callbackUrl: string;
  cancellationUrl: string;
  customerEmail: string;
  customerPhone: string;
  customerFirstName: string;
}

interface PaymentStatusResult {
  status: string;
  reference: string;
  [key: string]: any;
}

interface PesapalResponse {
  order_tracking_id?: string;
  redirect_url?: string;
  error?: { message: string };
  [key: string]: any;
}

const PESAPAL_ENVIRONMENT = process.env.PESAPAL_ENVIRONMENT || 'production';
const PESAPAL_BASE_URL =
  PESAPAL_ENVIRONMENT === 'sandbox'
    ? 'https://cybqa.pesapal.com/pesapalv3/api/'
    : 'https://pay.pesapal.com/v3/api/';

const CONSUMER_KEY = process.env.PESAPAL_CONSUMER_KEY || '';
const CONSUMER_SECRET = process.env.PESAPAL_CONSUMER_SECRET || '';
const CALLBACK_URL = process.env.PESAPAL_CALLBACK_URL || 'http://localhost:3001/api/payments/webhook';

let accessToken: string | null = null;
let tokenExpiry: number | null = null;
let ipnId: string | null = null;

class PesapalService {
  async getAccessToken(): Promise<string> {
    if (accessToken && tokenExpiry && Date.now() < tokenExpiry) {
      return accessToken;
    }

    const url = `${PESAPAL_BASE_URL}Auth/RequestToken`;
    console.log('Requesting Pesapal access token from:', url);

    const auth = Buffer.from(`${CONSUMER_KEY}:${CONSUMER_SECRET}`).toString('base64');

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        Authorization: `Basic ${auth}`,
        Accept: 'application/json',
      },
    });

    const result = (await response.json()) as PesapalResponse;
    console.log('Token response:', result);

    if (!response.ok || !result.token) {
      throw new Error(result.error?.message || 'Failed to get access token');
    }

    accessToken = result.token as string;
    tokenExpiry = Date.now() + 4 * 60 * 1000; // Cache for 4 minutes
    return accessToken;
  }

  async registerIPN(): Promise<string> {
    if (ipnId) return ipnId;

    try {
      const token = await this.getAccessToken();
      const url = `${PESAPAL_BASE_URL}URLSetup/RegisterIPN`;

      const response = await fetch(url, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          url: CALLBACK_URL,
          ipn_notification_type: 'GET',
        }),
      });

      const result = (await response.json()) as PesapalResponse;

      if (!response.ok || result.error) {
        if (result.error?.message?.includes('already exists')) {
          return await this.getExistingIPN();
        }
        throw new Error(result.error?.message || 'IPN registration failed');
      }

      ipnId = result.ipn_id as string;
      console.log('✓ IPN registered successfully, ID:', ipnId);
      return ipnId;
    } catch (err: any) {
      console.error('IPN registration error:', err.message);
      return await this.getExistingIPN();
    }
  }

  async getExistingIPN(): Promise<string> {
    const token = await this.getAccessToken();
    const url = `${PESAPAL_BASE_URL}URLSetup/GetIpnList`;

    const response = await fetch(url, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/json',
      },
    });

    const result = (await response.json()) as any[];

    if (response.ok && result?.length > 0) {
      const matchingIpn = result.find((ipn: any) => ipn.url === CALLBACK_URL) || result[0];
      ipnId = matchingIpn.ipn_id as string;
      console.log('✓ Using existing IPN ID:', ipnId);
      return ipnId;
    }

    throw new Error('No IPN found, please register manually');
  }

  async initializePayment(
    data: PaymentInitData
  ): Promise<{ order_tracking_id: string; redirect_url: string; error: null | string; status: string }> {
    const { merchantReference, amount, currency, description, callbackUrl, customerEmail, customerFirstName } = data;

    try {
      const token = await this.getAccessToken();
      const notificationId = await this.registerIPN();
      const url = `${PESAPAL_BASE_URL}Transactions/SubmitOrderRequest`;

      const payload = {
        id: merchantReference,
        currency: currency || 'UGX',
        amount: parseFloat(amount.toString()),
        description: description || `Order ${merchantReference}`,
        callback_url: callbackUrl,
        cancellation_url: callbackUrl,
        notification_id: notificationId,
        billing_address: {
          email_address: customerEmail,
          phone_number: '',
          country_code: 'UG',
          first_name: customerFirstName,
          last_name: '',
          line_1: '',
          city: '',
          state: '',
          postal_code: '',
        },
      };

      const response = await fetch(url, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify(payload),
      });

      const result = (await response.json()) as PesapalResponse;

      if (!response.ok || result.error) {
        throw new Error(result.error?.message || 'Payment failed');
      }

      if (!result.redirect_url) {
        throw new Error('No redirect_url in response');
      }

      return {
        order_tracking_id: result.order_tracking_id || '',
        redirect_url: result.redirect_url,
        error: null,
        status: 'PENDING',
      };
    } catch (err: any) {
      console.error('Payment initialization error:', err.message);
      return {
        order_tracking_id: '',
        redirect_url: '',
        error: err.message,
        status: 'FAILED',
      };
    }
  }

  async getPaymentStatus(orderTrackingId: string): Promise<PaymentStatusResult> {
    try {
      const token = await this.getAccessToken();
      const url = `${PESAPAL_BASE_URL}Transactions/GetTransactionStatus?orderTrackingId=${orderTrackingId}`;

      const response = await fetch(url, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: 'application/json',
        },
      });

      const result: any = await response.json();

      if (!response.ok) {
        throw new Error(result.message || 'Failed to query status');
      }

      return {
        status: result.payment_status_description || 'UNKNOWN',
        reference: result.merchant_reference || orderTrackingId,
        ...result,
      };
    } catch (err: any) {
      console.error('Query status error:', err.message);
      throw err;
    }
  }

  async requestRefund(pesapalReference: string, reason: string): Promise<any> {
    try {
      const token = await this.getAccessToken();
      const url = `${PESAPAL_BASE_URL}Transactions/RequestRefund`;

      const response = await fetch(url, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          pesapal_reference: pesapalReference,
          reason: reason,
        }),
      });

      const result = (await response.json()) as PesapalResponse;

      if (!response.ok || result.error) {
        throw new Error(result.error?.message || 'Refund request failed');
      }

      return result;
    } catch (err: any) {
      console.error('Refund request error:', err.message);
      throw err;
    }
  }
}

export const pesapalService = new PesapalService();
