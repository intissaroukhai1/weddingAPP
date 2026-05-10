using Microsoft.EntityFrameworkCore;
using weddingApp.Models;

namespace weddingApp.Data;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options)
    {
    }

    public DbSet<User> Users { get; set; }
    public DbSet<Invitation> Invitations { get; set; }
    public DbSet<Guest> Guests { get; set; }
    public DbSet<GalleryImage> GalleryImages { get; set; }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        modelBuilder.Entity<User>()
            .HasIndex(u => u.Email)
            .IsUnique();

        modelBuilder.Entity<Guest>()
            .HasIndex(g => g.Token)
            .IsUnique();

        modelBuilder.Entity<Invitation>()
            .HasOne(i => i.User)
            .WithMany()
            .HasForeignKey(i => i.CreatedBy)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<Guest>()
            .HasOne(g => g.Invitation)
            .WithMany(i => i.Guests)
            .HasForeignKey(g => g.InvitationId)
            .OnDelete(DeleteBehavior.Cascade);

        modelBuilder.Entity<GalleryImage>()
            .HasOne(g => g.Invitation)
            .WithMany(i => i.GalleryImages)
            .HasForeignKey(g => g.InvitationId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}