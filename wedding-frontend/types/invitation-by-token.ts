export interface InvitationByToken {
  invitationId: number;
  brideName: string;
  groomName: string;
  title: string;
  eventDate: string;
  eventTime: string;
  locationName: string;
  locationAddress: string;
  googleMapsUrl: string;
  message: string;
  backgroundImageUrl: string;
  musicUrl: string;
  themeColor: string;

  guestId: number;
  guestFullName: string;
  guestEmail: string;
  guestPhone: string;
  guestToken: string;
  guestStatus: string;
  guestCount: number;
  guestNote: string;
  respondedAt: string | null;
}