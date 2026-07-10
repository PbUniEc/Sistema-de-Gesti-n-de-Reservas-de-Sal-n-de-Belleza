using Backend.Data;
using Backend.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Backend.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ClientesController : ControllerBase
{
    private readonly SalonBellezaContext _context;

    public ClientesController(SalonBellezaContext context)
    {
        _context = context;
    }

    // GET: api/Clientes
    [HttpGet]
    public async Task<ActionResult<IEnumerable<Cliente>>> ObtenerClientes()
    {
        var clientes = await _context.Clientes
            .AsNoTracking()
            .OrderBy(c => c.Nombre)
            .ToListAsync();

        return Ok(clientes);
    }

    // GET: api/Clientes/5
    [HttpGet("{id:int}")]
    public async Task<ActionResult<Cliente>> ObtenerCliente(int id)
    {
        var cliente = await _context.Clientes
            .AsNoTracking()
            .FirstOrDefaultAsync(c => c.ClienteId == id);

        if (cliente == null)
        {
            return NotFound(new
            {
                mensaje = "Cliente no encontrado."
            });
        }

        return Ok(cliente);
    }

    // POST: api/Clientes
    [HttpPost]
    public async Task<ActionResult<Cliente>> CrearCliente(Cliente cliente)
    {
        var emailExiste = await _context.Clientes
            .AnyAsync(c => c.Email == cliente.Email);

        if (emailExiste)
        {
            return BadRequest(new
            {
                mensaje = "Ya existe un cliente con ese correo electrónico."
            });
        }

        _context.Clientes.Add(cliente);
        await _context.SaveChangesAsync();

        return CreatedAtAction(
            nameof(ObtenerCliente),
            new { id = cliente.ClienteId },
            cliente
        );
    }

    // PUT: api/Clientes/5
    [HttpPut("{id:int}")]
    public async Task<IActionResult> ActualizarCliente(
        int id,
        Cliente cliente
    )
    {
        if (id != cliente.ClienteId)
        {
            return BadRequest(new
            {
                mensaje = "El ID de la URL no coincide con el ID del cliente."
            });
        }

        var clienteExistente = await _context.Clientes
            .FirstOrDefaultAsync(c => c.ClienteId == id);

        if (clienteExistente == null)
        {
            return NotFound(new
            {
                mensaje = "Cliente no encontrado."
            });
        }

        var emailExiste = await _context.Clientes.AnyAsync(c =>
            c.Email == cliente.Email &&
            c.ClienteId != id
        );

        if (emailExiste)
        {
            return BadRequest(new
            {
                mensaje = "Ya existe otro cliente con ese correo electrónico."
            });
        }

        clienteExistente.Nombre = cliente.Nombre;
        clienteExistente.Telefono = cliente.Telefono;
        clienteExistente.Email = cliente.Email;
        clienteExistente.Direccion = cliente.Direccion;

        await _context.SaveChangesAsync();

        return Ok(new
        {
            mensaje = "Cliente actualizado correctamente.",
            cliente = clienteExistente
        });
    }

    // DELETE: api/Clientes/5
    [HttpDelete("{id:int}")]
    public async Task<IActionResult> EliminarCliente(int id)
    {
        var cliente = await _context.Clientes
            .FirstOrDefaultAsync(c => c.ClienteId == id);

        if (cliente == null)
        {
            return NotFound(new
            {
                mensaje = "Cliente no encontrado."
            });
        }

        var tieneReservas = await _context.Reservas
            .AnyAsync(r => r.ClienteId == id);

        if (tieneReservas)
        {
            return BadRequest(new
            {
                mensaje =
                    "No se puede eliminar el cliente porque tiene reservas registradas."
            });
        }

        _context.Clientes.Remove(cliente);
        await _context.SaveChangesAsync();

        return Ok(new
        {
            mensaje = "Cliente eliminado correctamente."
        });
    }
}