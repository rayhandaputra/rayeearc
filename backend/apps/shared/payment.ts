export type PaymentProvider = "midtrans" | "xendit";

export interface CreatePaymentInvoiceInput {
    orderId: string;
    invitationId: string;
    userId: string;
    amountIdr: number;
    customerName: string;
    customerEmail: string;
    description: string;
    returnUrl: string;
}

export interface PaymentInvoiceResult {
    provider: PaymentProvider;
    externalId: string;
    checkoutUrl: string;
    status: "pending" | "paid" | "expired" | "failed";
}

export interface PaymentWebhookPayload {
    provider: PaymentProvider;
    signature: string;
    rawBody: string;
}

export interface PaymentGatewayAdapter {
    readonly provider: PaymentProvider;
    createInvoice(input: CreatePaymentInvoiceInput): Promise<PaymentInvoiceResult>;
    verifyWebhook(payload: PaymentWebhookPayload): Promise<{
        orderId: string;
        status: "pending" | "paid" | "expired" | "failed";
    }>;
}
