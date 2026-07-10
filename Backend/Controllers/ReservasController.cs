using Backend.Data;
using Backend.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Backend.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ReservasController : ControllerBase
{
    private readonly SalonBellezaContext _context;

    public ReservasController(SalonBellezaContext context)
    {
        _context = context;
    }

    // GET: api/Reservas
    [HttpGet]
    public async Task<IActionResult> ObtenerReservas()
    {
        var reservas = await _context.Reservas
            .AsNoTracking()
            .Include(r => r.Cliente)
            .Include(r => r.Especialista)
            .Include(r => r.Servicio)
            .OrderBy(r => r.Fecha)
            .Select(r => new
            {
                r.ReservaId,
                r.ClienteId,
                cliente = r.Cliente!.Nombre,
                r.EspecialistaId,
                especialista = r.Especialista!.Nombre,
                area = r.Especialista.Area,
                r.ServicioId,
                servicio = r.Servicio!.Nombre,
                categoria = r.Servicio.Categoria,
                precio = r.Servicio.Precio,
                duracion = r.Servicio.Duracion,
                r.Fecha
            })
            .ToListAsync();

        return Ok(reservas);
    }

    // GET: api/Reservas/5
    [HttpGet("{id:int}")]
    public async Task<IActionResult> ObtenerReserva(int id)
    {
        var reserva = await _context.Reservas
            .AsNoTracking()
            .Include(r => r.Cliente)
            .Include(r => r.Especialista)
            .Include(r => r.Servicio)
            .Where(r => r.ReservaId == id)
            .Select(r => new
            {
                r.ReservaId,
                r.ClienteId,
                cliente = r.Cliente!.Nombre,
                r.EspecialistaId,
                especialista = r.Especialista!.Nombre,
                area = r.Especialista.Area,
                r.ServicioId,
                servicio = r.Servicio!.Nombre,
                categoria = r.Servicio.Categoria,
                precio = r.Servicio.Precio,
                duracion = r.Servicio.Duracion,
                r.Fecha
            })
            .FirstOrDefaultAsync();

        if (reserva == null)
        {
            return NotFound(new
            {
                mensaje = "Reserva no encontrada."
            });
        }

        return Ok(reserva);
    }

    // POST: api/Reservas
    [HttpPost]
    public async Task<IActionResult> CrearReserva(Reserva reserva)
    {
        var clienteExiste = await _context.Clientes
            .AnyAsync(c => c.ClienteId == reserva.ClienteId);

        if (!clienteExiste)
        {
            return BadRequest(new
            {
                mensaje = "El cliente seleccionado no existe."
            });
        }

        var especialistaExiste = await _context.Especialistas
            .AnyAsync(e => e.EspecialistaId == reserva.EspecialistaId);

        if (!especialistaExiste)
        {
            return BadRequest(new
            {
                mensaje = "El especialista seleccionado no existe."
            });
        }

        var servicioExiste = await _context.Servicios
            .AnyAsync(s => s.ServicioId == reserva.ServicioId);

        if (!servicioExiste)
        {
            return BadRequest(new
            {
                mensaje = "El servicio seleccionado no existe."
            });
        }

        var especialistaOcupado = await _context.Reservas.AnyAsync(r =>
            r.EspecialistaId == reserva.EspecialistaId &&
            r.Fecha == reserva.Fecha
        );

        if (especialistaOcupado)
        {
            return BadRequest(new
            {
                mensaje =
                    "El especialista ya tiene una reserva en esa fecha y hora."
            });
        }

        _context.Reservas.Add(reserva);
        await _context.SaveChangesAsync();

        return CreatedAtAction(
            nameof(ObtenerReserva),
            new { id = reserva.ReservaId },
            new
            {
                mensaje = "Reserva creada correctamente.",
                reserva
            }
        );
    }

    // PUT: api/Reservas/5
    [HttpPut("{id:int}")]
    public async Task<IActionResult> ActualizarReserva(
        int id,
        Reserva reserva
    )
    {
        if (id != reserva.ReservaId)
        {
            return BadRequest(new
            {
                mensaje =
                    "El ID de la URL no coincide con el ID de la reserva."
            });
        }

        var reservaExistente = await _context.Reservas
            .FirstOrDefaultAsync(r => r.ReservaId == id);

        if (reservaExistente == null)
        {
            return NotFound(new
            {
                mensaje = "Reserva no encontrada."
            });
        }

        var clienteExiste = await _context.Clientes
            .AnyAsync(c => c.ClienteId == reserva.ClienteId);

        if (!clienteExiste)
        {
            return BadRequest(new
            {
                mensaje = "El cliente seleccionado no existe."
            });
        }

        var especialistaExiste = await _context.Especialistas
            .AnyAsync(e => e.EspecialistaId == reserva.EspecialistaId);

        if (!especialistaExiste)
        {
            return BadRequest(new
            {
                mensaje = "El especialista seleccionado no existe."
            });
        }

        var servicioExiste = await _context.Servicios
            .AnyAsync(s => s.ServicioId == reserva.ServicioId);

        if (!servicioExiste)
        {
            return BadRequest(new
            {
                mensaje = "El servicio seleccionado no existe."
            });
        }

        var especialistaOcupado = await _context.Reservas.AnyAsync(r =>
            r.EspecialistaId == reserva.EspecialistaId &&
            r.Fecha == reserva.Fecha &&
            r.ReservaId != id
        );

        if (especialistaOcupado)
        {
            return BadRequest(new
            {
                mensaje =
                    "El especialista ya tiene otra reserva en esa fecha y hora."
            });
        }

        reservaExistente.ClienteId = reserva.ClienteId;
        reservaExistente.EspecialistaId = reserva.EspecialistaId;
        reservaExistente.ServicioId = reserva.ServicioId;
        reservaExistente.Fecha = reserva.Fecha;

        await _context.SaveChangesAsync();

        return Ok(new
        {
            mensaje = "Reserva actualizada correctamente.",
            reserva = reservaExistente
        });
    }

    // DELETE: api/Reservas/5
    [HttpDelete("{id:int}")]
    public async Task<IActionResult> EliminarReserva(int id)
    {
        var reserva = await _context.Reservas
            .FirstOrDefaultAsync(r => r.ReservaId == id);

        if (reserva == null)
        {
            return NotFound(new
            {
                mensaje = "Reserva no encontrada."
            });
        }

        _context.Reservas.Remove(reserva);
        await _context.SaveChangesAsync();

        return Ok(new
        {
            mensaje = "Reserva eliminada correctamente."
        });
    }
}