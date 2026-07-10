using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace Backend.Models;

[Table("Servicios")]
public class Servicio
{
    [Key]
    [Column("servicio_id")]
    public int ServicioId { get; set; }

    [Required]
    [MaxLength(100)]
    [Column("nombre")]
    public string Nombre { get; set; } = string.Empty;

    [Required]
    [MaxLength(100)]
    [Column("categoria")]
    public string Categoria { get; set; } = string.Empty;

    [Required]
    [Column("precio", TypeName = "decimal(10,2)")]
    public decimal Precio { get; set; }

    [Required]
    [Column("duracion")]
    public int Duracion { get; set; }

    public ICollection<Reserva> Reservas { get; set; } = new List<Reserva>();
}