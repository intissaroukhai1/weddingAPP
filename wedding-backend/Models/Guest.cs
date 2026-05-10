namespace weddingApp.Models;

public class Guest
{
    public int Id { get; set; }

    public int InvitationId { get; set; }
    public Invitation? Invitation { get; set; }

    public string FullName { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string Phone { get; set; } = string.Empty;

    public string Token { get; set; } = Guid.NewGuid().ToString("N");

    public string Status { get; set; } = "Pending";
    public int GuestCount { get; set; } = 1;
    public string Note { get; set; } = string.Empty;
    public DateTime? RespondedAt { get; set; }
}