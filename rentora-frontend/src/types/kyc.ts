export interface KycStatusResponse {
  kycId: string;
  userId: string;
  documentType: string;
  documentNumberMasked: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  rejectionReason?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface KycSubmitRequest {
  documentType: string;
  documentNumber: string;
  frontImageUrl: string;
  backImageUrl?: string;
  selfieImageUrl?: string;
}
