namespace weddingApp.DTOs.Invitation;

public class RespondInvitationDto
{
    public string Status { get; set; } = string.Empty; // Present / Absent
    public int GuestCount { get; set; } = 1;
    public string Note { get; set; } = string.Empty;
}