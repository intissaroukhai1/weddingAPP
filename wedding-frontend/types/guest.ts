export interface Guest {
  id: number;
  invitationId: number;
  fullName: string;
  email: string;
  phone: string;
  token: string;
  status: string;
  guestCount: number;
  note: string;
  respondedAt: string | null;
}