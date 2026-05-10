export interface InvitationResponseItem {
  guestId: number;
  invitationId: number;
  fullName: string;
  email: string;
  phone: string;
  status: string;
  guestCount: number;
  note: string;
  respondedAt: string | null;
}