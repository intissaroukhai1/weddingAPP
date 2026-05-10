namespace weddingApp.DTOs.Invitation;

public class UpdateGuestDto
{
    public string FullName { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string Phone { get; set; } = string.Empty;
    public int GuestCount { get; set; } = 1;
    public string Note { get; set; } = string.Empty;
}