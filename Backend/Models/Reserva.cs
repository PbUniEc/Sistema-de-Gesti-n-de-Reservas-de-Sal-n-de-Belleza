using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace Backend.Models;

[Table("Reservas")]
public class Reserva
{
    [Key]
    [Column("reserva_id")]
    public int ReservaId { get; set; }

    [Required]
    [Column("cliente_id")]
    public int ClienteId { get; set; }

    [Required]
    [Column("especialista_id")]
    public int EspecialistaId { get; set; }

    [Required]
    [Column("servicio_id")]
    public int ServicioId { get; set; }

    [Required]
    [Column("fecha")]
    public DateTime Fecha { get; set; }

    [ForeignKey(nameof(ClienteId))]
    public Cliente? Cliente { get; set; }

    [ForeignKey(nameof(EspecialistaId))]
    public Especialista? Especialista { get; set; }

    [ForeignKey(nameof(ServicioId))]
    public Servicio? Servicio { get; set; }
}