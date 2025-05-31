using System.ComponentModel.DataAnnotations;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using System.Text.Json;

namespace MinimalApiDemo;

/// <summary>
/// Represents a quiz question with multiple choice options
/// </summary>
public class Quiz
{
    /// <summary>
    /// Unique identifier for the quiz question
    /// </summary>
    public int Id { get; set; }
    
    /// <summary>
    /// The quiz question text
    /// </summary>
    [Required]
    public string Question { get; set; } = string.Empty;
    
    /// <summary>
    /// List of multiple choice options for this quiz
    /// </summary>
    public List<string> Options { get; set; } = new();
    
    /// <summary>
    /// Detailed explanation of the correct answer (optional)
    /// </summary>
    public string? CorrectAnswer { get; set; } = string.Empty;
    
    /// <summary>
    /// Index of the correct option in the Options list (0-based)
    /// </summary>
    public int CorrectIndex { get; set; }
    
    /// <summary>
    /// Collection of answers submitted by users for this quiz
    /// </summary>
    public List<Answer> Answers { get; set; } = new(); 
    
    /// <summary>
    /// Foreign key reference to the quiz group this quiz belongs to
    /// </summary>
    public int GroupId { get; set; }
    
    /// <summary>
    /// Navigation property to the parent quiz group
    /// </summary>
    public QuizGroup Group { get; set; } = null!;
}

/// <summary>
/// Represents a collection of related quiz questions
/// </summary>
public class QuizGroup
{
    /// <summary>
    /// Unique identifier for the quiz group
    /// </summary>
    public int Id { get; set; }
    
    /// <summary>
    /// Display name for the quiz group (e.g., "General Knowledge", "Science")
    /// </summary>
    public string Name { get; set; } = "";

    /// <summary>
    /// Collection of quiz questions belonging to this group
    /// </summary>
    public List<Quiz> Quizzes { get; set; } = new();
    
    /// <summary>
    /// Collection of quiz sessions created for this group
    /// </summary>
    public List<QuizSession> Sessions { get; set; } = new();
}

/// <summary>
/// Represents an active quiz session where users can participate
/// </summary>
public class QuizSession
{
    /// <summary>
    /// Unique identifier for the quiz session
    /// </summary>
    public int Id { get; set; }

    /// <summary>
    /// Foreign key reference to the quiz group for this session
    /// </summary>
    public int GroupId { get; set; }
    
    /// <summary>
    /// Navigation property to the quiz group
    /// </summary>
    public QuizGroup Group { get; set; } = null!;

    /// <summary>
    /// UTC timestamp when the quiz session is scheduled to start
    /// </summary>
    public DateTimeOffset StartTime { get; set; }

    /// <summary>
    /// Collection of answers submitted during this session
    /// </summary>
    public List<Answer> Answers { get; set; } = new();  
}

/// <summary>
/// Represents a user's answer to a specific quiz question in a session
/// </summary>
public class Answer
{
    /// <summary>
    /// Unique identifier for the answer record
    /// </summary>
    public int Id { get; set; }

    /// <summary>
    /// Foreign key reference to the quiz question being answered
    /// </summary>
    public int QuizId { get; set; }
    
    /// <summary>
    /// Navigation property to the quiz question
    /// </summary>
    public Quiz Quiz { get; set; } = null!;

    /// <summary>
    /// Foreign key reference to the quiz session this answer belongs to
    /// </summary>
    public int SessionId { get; set; }
    
    /// <summary>
    /// Navigation property to the quiz session
    /// </summary>
    public QuizSession Session { get; set; } = null!;

    /// <summary>
    /// The option selected by the user from the quiz's available options
    /// </summary>
    public string SelectedOption { get; set; } = string.Empty;
    
    /// <summary>
    /// Optional identifier for the user who submitted this answer
    /// </summary>
    public string? UserId { get; set; }
    
    /// <summary>
    /// Optional avatar/profile picture identifier for the user
    /// </summary>
    public string? Avatar { get; set; }

}

/// <summary>
/// Entity Framework configuration for the Quiz entity
/// Handles JSON serialization of the Options property for database storage
/// </summary>
public class QuizEntityTypeConfiguration : IEntityTypeConfiguration<Quiz>
{
    /// <summary>
    /// Configures how the Quiz entity is mapped to the database
    /// </summary>
    /// <param name="builder">The entity type builder for Quiz</param>
    public void Configure(EntityTypeBuilder<Quiz> builder)
    {
        // Configure JSON serialization for the Options list property
        // Stores the list as a JSON string in the database
        builder.Property(q => q.Options)
            .HasConversion(
                v => JsonSerializer.Serialize(v, (JsonSerializerOptions?)null),
                v => JsonSerializer.Deserialize<List<string>>(v ?? "[]", (JsonSerializerOptions?)null) ?? new()
            );
    }
}