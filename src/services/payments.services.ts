import { getToken } from "./auth.service";

const API_URL = import.meta.env.VITE_API_URL;

export type PaymentStatus =
  | "UNPAID"
  | "PENDING"
  | "PAID"
  | "FAILED"
  | "REFUNDED"
  | "NEEDS_CORRECTION";

export interface Payment {
  id: string;
  orderId: string;
  amount: string | number;
  status: PaymentStatus;
  paymentMethod: string;
  receiptImage: string | null;
  trackingCode: string | null;
  adminNote: string | null;
  reviewedAt: string | null;
  reviewedBy: string | null;
  createdAt: string;
  order: {
    id: string;
    customerPhone: string | null;
    shippingAddress: string | null;
    postalCode: string | null;
    user: {
      firstName: string;
      lastName: string | null;
      email: string;
    };
    items: {
      id: string;
      quantity: number;
      product: {
        id: string;
        name: string;
        slug: string;
        description?: string | null;
        price: string | number;
        imageUrl?: string | null;
        category?: string | null;
        stock: number;
        status: string;
        createdAt: string;
        updatedAt: string;
      };
    }[];
  };
}

function getAuthHeaders(): HeadersInit {
  const token = getToken();
  if (!token) {
    throw new Error("AUTH_REQUIRED");
  }

  return {
    Authorization: `Bearer ${token}`,
  };
}

export async function getPayments(): Promise<Payment[]> {
  const response = await fetch(`${API_URL}/payments`, {
    method: "GET",
    headers: getAuthHeaders(),
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(data?.message || "Failed to fetch payments");
  }

  return Array.isArray(data) ? data : [];
}

export async function updatePaymentStatus(
  id: string,
  status: PaymentStatus,
  adminNote?: string,
): Promise<Payment> {
  const response = await fetch(
    `${API_URL}/payments/${encodeURIComponent(id)}/status`,
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        ...getAuthHeaders(),
      },
      body: JSON.stringify({
        status,
        ...(adminNote !== undefined ? { adminNote } : {}),
      }),
    },
  );

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(data?.message || "Payment update failed");
  }

  return data as Payment;
}
