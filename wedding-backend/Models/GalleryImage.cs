namespace weddingApp.Models;

public class GalleryImage
{
    public int Id { get; set; }

    public int InvitationId { get; set; }
    public Invitation? Invitation { get; set; }

    public string ImageUrl { get; set; } = string.Empty;
    public int DisplayOrder { get; set; }
}