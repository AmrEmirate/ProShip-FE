const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5001/api';

export async function fetchApi(endpoint: string, options: RequestInit = {}) {
  const url = `${API_BASE_URL}${endpoint}`;
  const response = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || data.error || 'Terjadi kesalahan pada request API');
  }
  return data;
}

export const proshipApi = {
  // Auth & Profile
  loginWa: (phone: string, fullName?: string) =>
    fetchApi('/auth/login-wa', {
      method: 'POST',
      body: JSON.stringify({ phone, fullName }),
    }),

  getCustomer: (customerId: string) => fetchApi(`/auth/customer/${customerId}`),

  addAddress: (customerId: string, addressData: any) =>
    fetchApi(`/auth/customer/${customerId}/address`, {
      method: 'POST',
      body: JSON.stringify(addressData),
    }),

  // Smart Estimation & Carrier Recommendation
  calculateEstimation: (data: {
    weightCategory: string;
    customWeight?: number;
    pieces?: number;
    dimensions?: { length: number; width: number; height: number };
    destinationCity?: string;
  }) =>
    fetchApi('/estimation/calculate', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  // Orders & Resi
  createOrder: (orderData: any) =>
    fetchApi('/orders', {
      method: 'POST',
      body: JSON.stringify(orderData),
    }),

  getOrders: (params?: { customerId?: string; status?: string; search?: string }) => {
    const query = new URLSearchParams(params as any).toString();
    return fetchApi(`/orders${query ? `?${query}` : ''}`);
  },

  getOrderDetail: (identifier: string) => fetchApi(`/orders/${identifier}`),

  updateOrderStatus: (id: string, status: string) =>
    fetchApi(`/orders/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),

  // HUB Audit Webhook Trigger
  triggerHubAudit: (payload: {
    proshipResi: string;
    actualWeightKg: number;
    hubLocation?: string;
  }) =>
    fetchApi('/hub/webhook', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  // Wallet
  getWallet: (customerId: string) => fetchApi(`/wallet/${customerId}`),

  topupWallet: (customerId: string, amount: number, paymentMethod: string = 'QRIS') =>
    fetchApi('/wallet/topup', {
      method: 'POST',
      body: JSON.stringify({ customerId, amount, paymentMethod }),
    }),

  // AI Autonomous Dispute
  chatAiDispute: (payload: {
    message: string;
    customerPhone?: string;
    proshipResi?: string;
    channel?: string;
  }) =>
    fetchApi('/ai-dispute/chat', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  getDisputeTickets: () => fetchApi('/ai-dispute/tickets'),
};
