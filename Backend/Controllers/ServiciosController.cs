using Backend.Data;
using Backend.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Backend.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ServiciosController : ControllerBase
{
    private readonly SalonBellezaContext _context;

    public ServiciosController(SalonBellezaContext context)
    {
        _context = context;
    }

    // GET: api/Servicios
    [HttpGet]
    public async Task<ActionResult<IEnumerable<Servicio>>> ObtenerServicios()
    {
        var servicios = await _context.Servicios
            .AsNoTracking()
            .OrderBy(s => s.Nombre)
            .ToListAsync();

        return Ok(servicios);
    }

    // GET: api/Servicios/5
    [HttpGet("{id:int}")]
    public async Task<ActionResult<Servicio>> ObtenerServicio(int id)
    {
        var servicio = await _context.Servicios
            .AsNoTracking()
            .FirstOrDefaultAsync(s => s.ServicioId == id);

        if (servicio == null)
        {
            return NotFound(new
            {
                mensaje = "Servicio no encontrado."
            });
        }

        return Ok(servicio);
    }

    // POST: api/Servicios
    [HttpPost]
    public async Task<ActionResult<Servicio>> CrearServicio(Servicio servicio)
    {
        if (servicio.Precio <= 0)
        {
            return BadRequest(new
            {
                mensaje = "El precio debe ser mayor que cero."
            });
        }

        if (servicio.Duracion <= 0)
        {
            return BadRequest(new
            {
                mensaje = "La duración debe ser mayor que cero."
            });
        }

        _context.Servicios.Add(servicio);
        await _context.SaveChangesAsync();

        return CreatedAtAction(
            nameof(ObtenerServicio),
            new { id = servicio.ServicioId },
            servicio
        );
    }

    // PUT: api/Servicios/5
    [HttpPut("{id:int}")]
    public async Task<IActionResult> ActualizarServicio(
        int id,
        Servicio servicio
    )
    {
        if (id != servicio.ServicioId)
        {
            return BadRequest(new
            {
                mensaje =
                    "El ID de la URL no coincide con el ID del servicio."
            });
        }

        if (servicio.Precio <= 0)
        {
            return BadRequest(new
            {
                mensaje = "El precio debe ser mayor que cero."
            });
        }

        if (servicio.Duracion <= 0)
        {
            return BadRequest(new
            {
                mensaje = "La duración debe ser mayor que cero."
            });
        }

        var servicioExistente = await _context.Servicios
            .FirstOrDefaultAsync(s => s.ServicioId == id);

        if (servicioExistente == null)
        {
            return NotFound(new
            {
                mensaje = "Servicio no encontrado."
            });
        }

        servicioExistente.Nombre = servicio.Nombre;
        servicioExistente.Categoria = servicio.Categoria;
        servicioExistente.Precio = servicio.Precio;
        servicioExistente.Duracion = servicio.Duracion;

        await _context.SaveChangesAsync();

        return Ok(new
        {
            mensaje = "Servicio actualizado correctamente.",
            servicio = servicioExistente
        });
    }

    // DELETE: api/Servicios/5
    [HttpDelete("{id:int}")]
    public async Task<IActionResult> EliminarServicio(int id)
    {
        var servicio = await _context.Servicios
            .FirstOrDefaultAsync(s => s.ServicioId == id);

        if (servicio == null)
        {
            return NotFound(new
            {
                mensaje = "Servicio no encontrado."
            });
        }

        var tieneReservas = await _context.Reservas
            .AnyAsync(r => r.ServicioId == id);

        if (tieneReservas)
        {
            return BadRequest(new
            {
                mensaje =
                    "No se puede eliminar el servicio porque tiene reservas registradas."
            });
        }

        _context.Servicios.Remove(servicio);
        await _context.SaveChangesAsync();

        return Ok(new
        {
            mensaje = "Servicio eliminado correctamente."
        });
    }
}