namespace weddingApp.DTOs.Invitation;

public class GuestResponseDto
{
    public int Id { get; set; }
    public int InvitationId { get; set; }
    public string FullName { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string Phone { get; set; } = string.Empty;
    public string Token { get; set; } = string.Empty;
    public string Status { get; set; } = string.Empty;
    public int GuestCount { get; set; }
    public string Note { get; set; } = string.Empty;
    public DateTime? RespondedAt { get; set; }
}