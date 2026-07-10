using Backend.Data;
using Backend.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Backend.Controllers;

[ApiController]
[Route("api/[controller]")]
public class EspecialistasController : ControllerBase
{
    private readonly SalonBellezaContext _context;

    public EspecialistasController(SalonBellezaContext context)
    {
        _context = context;
    }

    // GET: api/Especialistas
    [HttpGet]
    public async Task<ActionResult<IEnumerable<Especialista>>> ObtenerEspecialistas()
    {
        var especialistas = await _context.Especialistas
            .AsNoTracking()
            .OrderBy(e => e.Nombre)
            .ToListAsync();

        return Ok(especialistas);
    }

    // GET: api/Especialistas/5
    [HttpGet("{id:int}")]
    public async Task<ActionResult<Especialista>> ObtenerEspecialista(int id)
    {
        var especialista = await _context.Especialistas
            .AsNoTracking()
            .FirstOrDefaultAsync(e => e.EspecialistaId == id);

        if (especialista == null)
        {
            return NotFound(new
            {
                mensaje = "Especialista no encontrado."
            });
        }

        return Ok(especialista);
    }

    // POST: api/Especialistas
    [HttpPost]
    public async Task<ActionResult<Especialista>> CrearEspecialista(
        Especialista especialista
    )
    {
        _context.Especialistas.Add(especialista);
        await _context.SaveChangesAsync();

        return CreatedAtAction(
            nameof(ObtenerEspecialista),
            new { id = especialista.EspecialistaId },
            especialista
        );
    }

    // PUT: api/Especialistas/5
    [HttpPut("{id:int}")]
    public async Task<IActionResult> ActualizarEspecialista(
        int id,
        Especialista especialista
    )
    {
        if (id != especialista.EspecialistaId)
        {
            return BadRequest(new
            {
                mensaje =
                    "El ID de la URL no coincide con el ID del especialista."
            });
        }

        var especialistaExistente = await _context.Especialistas
            .FirstOrDefaultAsync(e => e.EspecialistaId == id);

        if (especialistaExistente == null)
        {
            return NotFound(new
            {
                mensaje = "Especialista no encontrado."
            });
        }

        especialistaExistente.Nombre = especialista.Nombre;
        especialistaExistente.Area = especialista.Area;
        especialistaExistente.Telefono = especialista.Telefono;
        especialistaExistente.Horario = especialista.Horario;

        await _context.SaveChangesAsync();

        return Ok(new
        {
            mensaje = "Especialista actualizado correctamente.",
            especialista = especialistaExistente
        });
    }

    // DELETE: api/Especialistas/5
    [HttpDelete("{id:int}")]
    public async Task<IActionResult> EliminarEspecialista(int id)
    {
        var especialista = await _context.Especialistas
            .FirstOrDefaultAsync(e => e.EspecialistaId == id);

        if (especialista == null)
        {
            return NotFound(new
            {
                mensaje = "Especialista no encontrado."
            });
        }

        var tieneReservas = await _context.Reservas
            .AnyAsync(r => r.EspecialistaId == id);

        if (tieneReservas)
        {
            return BadRequest(new
            {
                mensaje =
                    "No se puede eliminar el especialista porque tiene reservas registradas."
            });
        }

        _context.Especialistas.Remove(especialista);
        await _context.SaveChangesAsync();

        return Ok(new
        {
            mensaje = "Especialista eliminado correctamente."
        });
    }
}