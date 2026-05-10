using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using weddingApp.Data;
using weddingApp.DTOs.Invitation;
using weddingApp.Models;

namespace weddingApp.Controllers;

[ApiController]
[Route("api/[controller]")]
public class InvitationsController : ControllerBase
{
    private readonly AppDbContext _context;

    public InvitationsController(AppDbContext context)
    {
        _context = context;
    }

    [Authorize(Roles = "Admin")]
    [HttpPost]
    public async Task<IActionResult> CreateInvitation([FromBody] CreateInvitationDto request)
    {
        if (string.IsNullOrWhiteSpace(request.BrideName) ||
            string.IsNullOrWhiteSpace(request.GroomName) ||
            string.IsNullOrWhiteSpace(request.Title) ||
            string.IsNullOrWhiteSpace(request.LocationName))
        {
            return BadRequest(new
            {
                message = "BrideName, GroomName, Title and LocationName are required."
            });
        }

        var userIdClaim = User.FindFirst("userId")?.Value;

        if (string.IsNullOrWhiteSpace(userIdClaim))
        {
            return Unauthorized(new { message = "User ID not found in token." });
        }

        if (!int.TryParse(userIdClaim, out int userId))
        {
            return Unauthorized(new { message = "Invalid user ID in token." });
        }

        var admin = await _context.Users.FirstOrDefaultAsync(u => u.Id == userId);

        if (admin == null)
        {
            return Unauthorized(new { message = "Admin user not found." });
        }

        var invitation = new Invitation
        {
            BrideName = request.BrideName,
            GroomName = request.GroomName,
            Title = request.Title,
            EventDate = request.EventDate,
            EventTime = request.EventTime,
            LocationName = request.LocationName,
            LocationAddress = request.LocationAddress,
            GoogleMapsUrl = request.GoogleMapsUrl,
            Message = request.Message,
            BackgroundImageUrl = request.BackgroundImageUrl,
            MusicUrl = request.MusicUrl,
            ThemeColor = request.ThemeColor,
            CreatedBy = admin.Id
        };

        _context.Invitations.Add(invitation);
        await _context.SaveChangesAsync();

        return Ok(new
        {
            message = "Invitation created successfully.",
            invitationId = invitation.Id,
            brideName = invitation.BrideName,
            groomName = invitation.GroomName,
            title = invitation.Title,
            createdBy = admin.Email
        });
    }
    [Authorize(Roles = "Admin")]
    [HttpGet]
    public async Task<ActionResult<IEnumerable<InvitationResponseDto>>> GetAllInvitations()
    {
        var invitations = await _context.Invitations
            .OrderByDescending(i => i.Id)
            .Select(i => new InvitationResponseDto
            {
                Id = i.Id,
                BrideName = i.BrideName,
                GroomName = i.GroomName,
                Title = i.Title,
                EventDate = i.EventDate,
                EventTime = i.EventTime,
                LocationName = i.LocationName,
                LocationAddress = i.LocationAddress,
                GoogleMapsUrl = i.GoogleMapsUrl,
                Message = i.Message,
                BackgroundImageUrl = i.BackgroundImageUrl,
                MusicUrl = i.MusicUrl,
                ThemeColor = i.ThemeColor,
                CreatedBy = i.CreatedBy
            })
            .ToListAsync();

        return Ok(invitations);
    }

    [Authorize(Roles = "Admin")]
    [HttpGet("{id}")]
    public async Task<ActionResult<InvitationResponseDto>> GetInvitationById(int id)
    {
        var invitation = await _context.Invitations
            .Where(i => i.Id == id)
            .Select(i => new InvitationResponseDto
            {
                Id = i.Id,
                BrideName = i.BrideName,
                GroomName = i.GroomName,
                Title = i.Title,
                EventDate = i.EventDate,
                EventTime = i.EventTime,
                LocationName = i.LocationName,
                LocationAddress = i.LocationAddress,
                GoogleMapsUrl = i.GoogleMapsUrl,
                Message = i.Message,
                BackgroundImageUrl = i.BackgroundImageUrl,
                MusicUrl = i.MusicUrl,
                ThemeColor = i.ThemeColor,
                CreatedBy = i.CreatedBy
            })
            .FirstOrDefaultAsync();

        if (invitation == null)
        {
            return NotFound(new { message = "Invitation not found." });
        }

        return Ok(invitation);
    }
    [Authorize(Roles = "Admin")]
    [HttpPost("{invitationId}/guests")]
    public async Task<ActionResult<GuestResponseDto>> AddGuest(
    int invitationId,
    [FromBody] AddGuestDto request)
    {
        if (string.IsNullOrWhiteSpace(request.FullName) ||
            string.IsNullOrWhiteSpace(request.Email))
        {
            return BadRequest(new
            {
                message = "FullName and Email are required."
            });
        }

        var invitation = await _context.Invitations
            .FirstOrDefaultAsync(i => i.Id == invitationId);

        if (invitation == null)
        {
            return NotFound(new { message = "Invitation not found." });
        }

        var existingGuest = await _context.Guests
            .FirstOrDefaultAsync(g =>
                g.InvitationId == invitationId &&
                g.Email == request.Email);

        if (existingGuest != null)
        {
            return BadRequest(new
            {
                message = "A guest with this email already exists for this invitation."
            });
        }

        var guest = new Guest
        {
            InvitationId = invitationId,
            FullName = request.FullName,
            Email = request.Email,
            Phone = request.Phone,
            GuestCount = request.GuestCount <= 0 ? 1 : request.GuestCount,
            Note = request.Note,
            Token = Guid.NewGuid().ToString("N"),
            Status = "Pending"
        };

        _context.Guests.Add(guest);
        await _context.SaveChangesAsync();

        var response = new GuestResponseDto
        {
            Id = guest.Id,
            InvitationId = guest.InvitationId,
            FullName = guest.FullName,
            Email = guest.Email,
            Phone = guest.Phone,
            Token = guest.Token,
            Status = guest.Status,
            GuestCount = guest.GuestCount,
            Note = guest.Note,
            RespondedAt = guest.RespondedAt
        };

        return Ok(response);

    }
    [Authorize(Roles = "Admin")]
    [HttpGet("{invitationId}/guests")]
    public async Task<ActionResult<IEnumerable<GuestResponseDto>>> GetGuestsByInvitation(int invitationId)
    {
        var invitationExists = await _context.Invitations
            .AnyAsync(i => i.Id == invitationId);

        if (!invitationExists)
        {
            return NotFound(new { message = "Invitation not found." });
        }

        var guests = await _context.Guests
            .Where(g => g.InvitationId == invitationId)
            .OrderBy(g => g.Id)
            .Select(g => new GuestResponseDto
            {
                Id = g.Id,
                InvitationId = g.InvitationId,
                FullName = g.FullName,
                Email = g.Email,
                Phone = g.Phone,
                Token = g.Token,
                Status = g.Status,
                GuestCount = g.GuestCount,
                Note = g.Note,
                RespondedAt = g.RespondedAt
            })
            .ToListAsync();

        return Ok(guests);
    }
    [AllowAnonymous]
    [HttpGet("by-token/{token}")]
    public async Task<ActionResult<InvitationByTokenResponseDto>> GetInvitationByToken(string token)
    {
        if (string.IsNullOrWhiteSpace(token))
        {
            return BadRequest(new { message = "Token is required." });
        }

        var guest = await _context.Guests
            .Include(g => g.Invitation)
            .FirstOrDefaultAsync(g => g.Token == token);

        if (guest == null)
        {
            return NotFound(new { message = "Guest invitation not found." });
        }

        if (guest.Invitation == null)
        {
            return NotFound(new { message = "Invitation not found for this token." });
        }

        var response = new InvitationByTokenResponseDto
        {
            InvitationId = guest.Invitation.Id,
            BrideName = guest.Invitation.BrideName,
            GroomName = guest.Invitation.GroomName,
            Title = guest.Invitation.Title,
            EventDate = guest.Invitation.EventDate,
            EventTime = guest.Invitation.EventTime,
            LocationName = guest.Invitation.LocationName,
            LocationAddress = guest.Invitation.LocationAddress,
            GoogleMapsUrl = guest.Invitation.GoogleMapsUrl,
            Message = guest.Invitation.Message,
            BackgroundImageUrl = guest.Invitation.BackgroundImageUrl,
            MusicUrl = guest.Invitation.MusicUrl,
            ThemeColor = guest.Invitation.ThemeColor,

            GuestId = guest.Id,
            GuestFullName = guest.FullName,
            GuestEmail = guest.Email,
            GuestPhone = guest.Phone,
            GuestToken = guest.Token,
            GuestStatus = guest.Status,
            GuestCount = guest.GuestCount,
            GuestNote = guest.Note,
            RespondedAt = guest.RespondedAt
        };

        return Ok(response);
    }
    [AllowAnonymous]
    [HttpPost("respond/{token}")]
    public async Task<ActionResult<RespondInvitationResponseDto>> RespondToInvitation(
    string token,
    [FromBody] RespondInvitationDto request)
    {
        if (string.IsNullOrWhiteSpace(token))
        {
            return BadRequest(new { message = "Token is required." });
        }

        if (string.IsNullOrWhiteSpace(request.Status))
        {
            return BadRequest(new { message = "Status is required." });
        }

        var normalizedStatus = request.Status.Trim().ToLower();

        if (normalizedStatus != "present" && normalizedStatus != "absent")
        {
            return BadRequest(new
            {
                message = "Status must be either 'Present' or 'Absent'."
            });
        }

        var guest = await _context.Guests
            .FirstOrDefaultAsync(g => g.Token == token);

        if (guest == null)
        {
            return NotFound(new { message = "Guest invitation not found." });
        }

        guest.Status = normalizedStatus == "present" ? "Present" : "Absent";
        guest.GuestCount = request.GuestCount <= 0 ? 1 : request.GuestCount;
        guest.Note = request.Note ?? string.Empty;
        guest.RespondedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync();

        var response = new RespondInvitationResponseDto
        {
            GuestId = guest.Id,
            InvitationId = guest.InvitationId,
            GuestFullName = guest.FullName,
            GuestEmail = guest.Email,
            Status = guest.Status,
            GuestCount = guest.GuestCount,
            Note = guest.Note,
            RespondedAt = guest.RespondedAt
        };

        return Ok(response);
    }
    [Authorize(Roles = "Admin")]
    [HttpGet("{invitationId}/responses")]
    public async Task<ActionResult<IEnumerable<InvitationGuestResponseDto>>> GetInvitationResponses(int invitationId)
    {
        var invitationExists = await _context.Invitations
            .AnyAsync(i => i.Id == invitationId);

        if (!invitationExists)
        {
            return NotFound(new { message = "Invitation not found." });
        }

        var responses = await _context.Guests
            .Where(g => g.InvitationId == invitationId)
            .OrderByDescending(g => g.RespondedAt.HasValue)
            .ThenByDescending(g => g.RespondedAt)
            .ThenBy(g => g.FullName)
            .Select(g => new InvitationGuestResponseDto
            {
                GuestId = g.Id,
                InvitationId = g.InvitationId,
                FullName = g.FullName,
                Email = g.Email,
                Phone = g.Phone,
                Status = g.Status,
                GuestCount = g.GuestCount,
                Note = g.Note,
                RespondedAt = g.RespondedAt
            })
            .ToListAsync();

        return Ok(responses);
    }
    [Authorize(Roles = "Admin")]
    [HttpPut("{id}")]
    public async Task<IActionResult> UpdateInvitation(int id, [FromBody] UpdateInvitationDto request)
    {
        if (string.IsNullOrWhiteSpace(request.BrideName) ||
            string.IsNullOrWhiteSpace(request.GroomName) ||
            string.IsNullOrWhiteSpace(request.Title) ||
            string.IsNullOrWhiteSpace(request.LocationName))
        {
            return BadRequest(new
            {
                message = "BrideName, GroomName, Title and LocationName are required."
            });
        }

        var invitation = await _context.Invitations
            .FirstOrDefaultAsync(i => i.Id == id);

        if (invitation == null)
        {
            return NotFound(new { message = "Invitation not found." });
        }

        invitation.BrideName = request.BrideName;
        invitation.GroomName = request.GroomName;
        invitation.Title = request.Title;
        invitation.EventDate = DateTime.SpecifyKind(request.EventDate, DateTimeKind.Utc);
        invitation.EventTime = request.EventTime;
        invitation.LocationName = request.LocationName;
        invitation.LocationAddress = request.LocationAddress;
        invitation.GoogleMapsUrl = request.GoogleMapsUrl;
        invitation.Message = request.Message;
        invitation.BackgroundImageUrl = request.BackgroundImageUrl;
        invitation.MusicUrl = request.MusicUrl;
        invitation.ThemeColor = request.ThemeColor;

        await _context.SaveChangesAsync();

        return Ok(new
        {
            message = "Invitation updated successfully.",
            invitationId = invitation.Id,
            brideName = invitation.BrideName,
            groomName = invitation.GroomName,
            title = invitation.Title
        });
    }
    [Authorize(Roles = "Admin")]
    [HttpDelete("{id}")]
    public async Task<IActionResult> DeleteInvitation(int id)
    {
        var invitation = await _context.Invitations
            .FirstOrDefaultAsync(i => i.Id == id);

        if (invitation == null)
        {
            return NotFound(new { message = "Invitation not found." });
        }

        _context.Invitations.Remove(invitation);
        await _context.SaveChangesAsync();

        return Ok(new
        {
            message = "Invitation deleted successfully.",
            invitationId = id
        });
    }
    [Authorize(Roles = "Admin")]
    [HttpPut("{invitationId}/guests/{guestId}")]
    public async Task<ActionResult<GuestResponseDto>> UpdateGuest(
    int invitationId,
    int guestId,
    [FromBody] UpdateGuestDto request)
    {
        if (string.IsNullOrWhiteSpace(request.FullName) ||
            string.IsNullOrWhiteSpace(request.Email))
        {
            return BadRequest(new
            {
                message = "FullName and Email are required."
            });
        }

        var invitationExists = await _context.Invitations
            .AnyAsync(i => i.Id == invitationId);

        if (!invitationExists)
        {
            return NotFound(new { message = "Invitation not found." });
        }

        var guest = await _context.Guests
            .FirstOrDefaultAsync(g => g.Id == guestId && g.InvitationId == invitationId);

        if (guest == null)
        {
            return NotFound(new { message = "Guest not found for this invitation." });
        }

        var emailAlreadyUsed = await _context.Guests
            .AnyAsync(g =>
                g.InvitationId == invitationId &&
                g.Email == request.Email &&
                g.Id != guestId);

        if (emailAlreadyUsed)
        {
            return BadRequest(new
            {
                message = "Another guest with this email already exists for this invitation."
            });
        }

        guest.FullName = request.FullName;
        guest.Email = request.Email;
        guest.Phone = request.Phone;
        guest.GuestCount = request.GuestCount <= 0 ? 1 : request.GuestCount;
        guest.Note = request.Note ?? string.Empty;

        await _context.SaveChangesAsync();

        var response = new GuestResponseDto
        {
            Id = guest.Id,
            InvitationId = guest.InvitationId,
            FullName = guest.FullName,
            Email = guest.Email,
            Phone = guest.Phone,
            Token = guest.Token,
            Status = guest.Status,
            GuestCount = guest.GuestCount,
            Note = guest.Note,
            RespondedAt = guest.RespondedAt
        };

        return Ok(response);
    }
    [Authorize(Roles = "Admin")]
    [HttpDelete("{invitationId}/guests/{guestId}")]
    public async Task<IActionResult> DeleteGuest(int invitationId, int guestId)
    {
        var invitationExists = await _context.Invitations
            .AnyAsync(i => i.Id == invitationId);

        if (!invitationExists)
        {
            return NotFound(new { message = "Invitation not found." });
        }

        var guest = await _context.Guests
            .FirstOrDefaultAsync(g => g.Id == guestId && g.InvitationId == invitationId);

        if (guest == null)
        {
            return NotFound(new { message = "Guest not found for this invitation." });
        }

        _context.Guests.Remove(guest);
        await _context.SaveChangesAsync();

        return Ok(new
        {
            message = "Guest deleted successfully.",
            guestId = guestId,
            invitationId = invitationId
        });
    }
}