using System;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Storage.ValueConversion;

namespace MinimalApiDemo;

public class QuizDbContext : DbContext
{
    public QuizDbContext(DbContextOptions<QuizDbContext> options) : base(options) { }

    // DbSet representing quiz groups (each group has multiple quizzes)
    public DbSet<QuizGroup> QuizGroups { get; set; } = null!;
    
    //individual quizzes
    public DbSet<Quiz> Quizzes { get; set; } = null!;
    
    // active quiz sessions
    public DbSet<QuizSession> QuizSessions { get; set; } = null!;
    
    //users' answers in a session
    public DbSet<Answer> Answers { get; set; } = null!;

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        // Apply entity configuration for Quiz
        modelBuilder.ApplyConfiguration(new QuizEntityTypeConfiguration());

        // Convert DateTimeOffset to ISO-8601 string (TEXT) when storing in SQLite
        // This ensures consistent format and time zone handling
        var dtoConverter = new ValueConverter<DateTimeOffset, string>(
            v => v.ToString("o"),               // Serialize to ISO 8601 string
            v => DateTimeOffset.Parse(v));      // Parse back to DateTimeOffset

        modelBuilder.Entity<QuizSession>()
            .Property(s => s.StartTime)
            .HasColumnType("TEXT")
            .HasConversion(dtoConverter);

        // Configure foreign key from Answer.SessionId to QuizSession.Id
        // When a session is deleted, related answers are also deleted (Cascade)
        modelBuilder.Entity<Answer>()
            .HasOne(a => a.Session)
            .WithMany(s => s.Answers)
            .HasForeignKey(a => a.SessionId)
            .OnDelete(DeleteBehavior.Cascade);

        // Configure foreign key from Answer.QuizId to Quiz.Id
        // When a quiz is deleted, related answers are also deleted (Cascade)
        modelBuilder.Entity<Answer>()
            .HasOne(a => a.Quiz)
            .WithMany(q => q.Answers)
            .HasForeignKey(a => a.QuizId)
            .OnDelete(DeleteBehavior.Cascade);

        base.OnModelCreating(modelBuilder);
    }
}
