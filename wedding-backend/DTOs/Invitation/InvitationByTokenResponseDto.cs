namespace weddingApp.DTOs.Invitation;

public class InvitationByTokenResponseDto
{
    public int InvitationId { get; set; }
    public string BrideName { get; set; } = string.Empty;
    public string GroomName { get; set; } = string.Empty;
    public string Title { get; set; } = string.Empty;
    public DateTime EventDate { get; set; }
    public string EventTime { get; set; } = string.Empty;
    public string LocationName { get; set; } = string.Empty;
    public string LocationAddress { get; set; } = string.Empty;
    public string GoogleMapsUrl { get; set; } = string.Empty;
    public string Message { get; set; } = string.Empty;
    public string BackgroundImageUrl { get; set; } = string.Empty;
    public string MusicUrl { get; set; } = string.Empty;
    public string ThemeColor { get; set; } = string.Empty;

    public int GuestId { get; set; }
    public string GuestFullName { get; set; } = string.Empty;
    public string GuestEmail { get; set; } = string.Empty;
    public string GuestPhone { get; set; } = string.Empty;
    public string GuestToken { get; set; } = string.Empty;
    public string GuestStatus { get; set; } = string.Empty;
    public int GuestCount { get; set; }
    public string GuestNote { get; set; } = string.Empty;
    public DateTime? RespondedAt { get; set; }
}