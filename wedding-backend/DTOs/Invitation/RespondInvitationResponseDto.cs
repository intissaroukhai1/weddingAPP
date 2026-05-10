namespace weddingApp.DTOs.Invitation;

public class RespondInvitationResponseDto
{
    public int GuestId { get; set; }
    public int InvitationId { get; set; }
    public string GuestFullName { get; set; } = string.Empty;
    public string GuestEmail { get; set; } = string.Empty;
    public string Status { get; set; } = string.Empty;
    public int GuestCount { get; set; }
    public string Note { get; set; } = string.Empty;
    public DateTime? RespondedAt { get; set; }
}