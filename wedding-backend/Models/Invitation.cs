namespace weddingApp.Models;

public class Invitation
{
    public int Id { get; set; }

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
    public string ThemeColor { get; set; } = "#D4A373";

    public int CreatedBy { get; set; }
    public User? User { get; set; }

    public List<Guest> Guests { get; set; } = new();
    public List<GalleryImage> GalleryImages { get; set; } = new();
}