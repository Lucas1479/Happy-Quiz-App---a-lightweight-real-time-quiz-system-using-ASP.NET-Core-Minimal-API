using System;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Storage.ValueConversion;

namespace MinimalApiDemo;

public class QuizDbContext : DbContext
{
    public QuizDbContext(DbContextOptions<QuizDbContext> options) : base(options) { }

    public DbSet<QuizGroup> QuizGroups { get; set; } = null!;
    public DbSet<Quiz> Quizzes { get; set; } = null!;
    public DbSet<QuizSession> QuizSessions { get; set; } = null!;
    public DbSet<Answer> Answers { get; set; } = null!;

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.ApplyConfiguration(new QuizEntityTypeConfiguration());

        // 将 DateTimeOffset 转为 ISO-8601 字符串存入 SQLite TEXT 列，并在读取时解析回来
        var dtoConverter = new ValueConverter<DateTimeOffset, string>(
            v => v.ToString("o"),         // 存储为 ISO 8601 带时区的字符串
            v => DateTimeOffset.Parse(v));  // 读取时解析回 DateTimeOffset

        modelBuilder.Entity<QuizSession>()
            .Property(s => s.StartTime)
            .HasColumnType("TEXT")
            .HasConversion(dtoConverter);

        // 配置 Answer.Session 外键
        modelBuilder.Entity<Answer>()
            .HasOne(a => a.Session)
            .WithMany(s => s.Answers)
            .HasForeignKey(a => a.SessionId)
            .OnDelete(DeleteBehavior.Cascade);

        // 配置 Answer.Quiz 外键
        modelBuilder.Entity<Answer>()
            .HasOne(a => a.Quiz)
            .WithMany(q => q.Answers)
            .HasForeignKey(a => a.QuizId)
            .OnDelete(DeleteBehavior.Cascade);

        base.OnModelCreating(modelBuilder);
    }
}