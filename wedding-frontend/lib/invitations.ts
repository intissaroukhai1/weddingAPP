import { api } from "@/lib/api";
import { getToken } from "@/lib/auth";
import { Invitation } from "@/types/invitation";
import { CreateInvitationRequest } from "@/types/create-invitation";
import { Guest } from "@/types/guest";
import { InvitationResponseItem } from "@/types/response";
import { InvitationByToken } from "@/types/invitation-by-token";


export async function getInvitations(): Promise<Invitation[]> {
  const token = getToken();

  const response = await api.get<Invitation[]>("/Invitations", {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return response.data;
}

export async function getInvitationById(id: number): Promise<Invitation> {
  const token = getToken();

  const response = await api.get<Invitation>(`/Invitations/${id}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return response.data;
}

export async function createInvitation(data: CreateInvitationRequest) {
  const token = getToken();

  const response = await api.post("/Invitations", data, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return response.data;
}

export async function updateInvitation(
  id: number,
  data: CreateInvitationRequest
) {
  const token = getToken();

  const response = await api.put(`/Invitations/${id}`, data, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return response.data;
}

export async function deleteInvitation(id: number) {
  const token = getToken();

  const response = await api.delete(`/Invitations/${id}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return response.data;
}

export async function getGuestsByInvitation(
  invitationId: number
): Promise<Guest[]> {
  const token = getToken();

  const response = await api.get<Guest[]>(
    `/Invitations/${invitationId}/guests`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  return response.data;
}

export async function addGuest(
  invitationId: number,
  data: {
    fullName: string;
    email: string;
    phone: string;
    guestCount: number;
    note: string;
  }
) {
  const token = getToken();

  const response = await api.post(
    `/Invitations/${invitationId}/guests`,
    data,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  return response.data;
}

export async function updateGuest(
  invitationId: number,
  guestId: number,
  data: {
    fullName: string;
    email: string;
    phone: string;
    guestCount: number;
    note: string;
  }
) {
  const token = getToken();

  const response = await api.put(
    `/Invitations/${invitationId}/guests/${guestId}`,
    data,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  return response.data;
}

export async function deleteGuest(
  invitationId: number,
  guestId: number
) {
  const token = getToken();

  const response = await api.delete(
    `/Invitations/${invitationId}/guests/${guestId}`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  return response.data;
}
export async function getResponsesByInvitation(
  invitationId: number
): Promise<InvitationResponseItem[]> {
  const token = getToken();

  const response = await api.get<InvitationResponseItem[]>(
    `/Invitations/${invitationId}/responses`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  return response.data;
}
export async function getInvitationByToken(
  token: string
): Promise<InvitationByToken> {
  const response = await api.get<InvitationByToken>(
    `/Invitations/by-token/${token}`
  );

  return response.data;
}

export async function respondToInvitation(
  token: string,
  data: {
    status: string;
    guestCount: number;
    note: string;
  }
) {
  const response = await api.post(`/Invitations/respond/${token}`, data);
  return response.data;
}