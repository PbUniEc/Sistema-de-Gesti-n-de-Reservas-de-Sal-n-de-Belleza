using Backend.Models;
using Microsoft.EntityFrameworkCore;

namespace Backend.Data;

public class SalonBellezaContext : DbContext
{
    public SalonBellezaContext(
        DbContextOptions<SalonBellezaContext> options
    ) : base(options)
    {
    }

    public DbSet<Cliente> Clientes { get; set; }
    public DbSet<Especialista> Especialistas { get; set; }
    public DbSet<Servicio> Servicios { get; set; }
    public DbSet<Reserva> Reservas { get; set; }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        modelBuilder.Entity<Cliente>()
            .HasIndex(c => c.Email)
            .IsUnique();

        modelBuilder.Entity<Reserva>()
            .HasOne(r => r.Cliente)
            .WithMany(c => c.Reservas)
            .HasForeignKey(r => r.ClienteId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<Reserva>()
            .HasOne(r => r.Especialista)
            .WithMany(e => e.Reservas)
            .HasForeignKey(r => r.EspecialistaId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<Reserva>()
            .HasOne(r => r.Servicio)
            .WithMany(s => s.Reservas)
            .HasForeignKey(r => r.ServicioId)
            .OnDelete(DeleteBehavior.Restrict);
    }
}