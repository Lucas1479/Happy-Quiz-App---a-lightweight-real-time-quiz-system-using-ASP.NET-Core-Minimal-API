using System.ComponentModel.DataAnnotations;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using System.Text.Json;

namespace MinimalApiDemo;

public class Quiz
{
    public int Id { get; set; }
    [Required]
    public string Question { get; set; } = string.Empty;
    public List<string> Options { get; set; } = new();
    public string? CorrectAnswer { get; set; } = string.Empty;
    
    public int CorrectIndex { get; set; }
    public List<Answer> Answers { get; set; } = new(); 
    
    public int GroupId { get; set; }
    public QuizGroup Group { get; set; } = null!;
}

public class QuizGroup
{
    public int Id { get; set; }
    public string Name { get; set; } = "";

    public List<Quiz> Quizzes { get; set; } = new();
    public List<QuizSession> Sessions { get; set; } = new();
}

public class QuizSession
{
    public int Id { get; set; }

    public int GroupId { get; set; }
    public QuizGroup Group { get; set; } = null!;

    public DateTimeOffset   StartTime { get; set; }

    public List<Answer> Answers { get; set; } = new();  // ✅ 建议保留这个导航属性
}


public class Answer
{
    public int Id { get; set; }

    public int QuizId { get; set; }
    public Quiz Quiz { get; set; } = null!;

    public int SessionId { get; set; }
    public QuizSession Session { get; set; } = null!;

    public string SelectedOption { get; set; } = string.Empty;
    public string? UserId { get; set; }
    
    public string? Avatar { get; set; }

}

public class QuizEntityTypeConfiguration : IEntityTypeConfiguration<Quiz>
{
    public void Configure(EntityTypeBuilder<Quiz> builder)
    {
        builder.Property(q => q.Options)
            .HasConversion(
                v => JsonSerializer.Serialize(v, (JsonSerializerOptions?)null),
                v => JsonSerializer.Deserialize<List<string>>(v ?? "[]", (JsonSerializerOptions?)null) ?? new()
            );
    }
}