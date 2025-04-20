using Microsoft.EntityFrameworkCore;
using MinimalApiDemo;
using System.Diagnostics;
using System.IO;
using Microsoft.AspNetCore.Http;


var builder = WebApplication.CreateBuilder(args);

builder.Services.AddDbContext<QuizDbContext>(options =>
    options.UseSqlite("Data Source=quizzes.db"));

builder.Services.AddCors(o => o.AddDefaultPolicy(p =>
    p.WithOrigins("http://localhost:3000").AllowAnyMethod().AllowAnyHeader()));

var app = builder.Build();
app.UseCors();

// 自动迁移 + 种子数据
using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<QuizDbContext>();
    db.Database.Migrate();

    if (!db.QuizGroups.Any())
    {
        var group = new QuizGroup { Name = "General Knowledge" };
        db.QuizGroups.Add(group);
        db.SaveChanges();  // 保存以获得 group.Id

        var quizzes = new List<Quiz>
        {
            new Quiz {
                Question = "Which country has a land area most similar to New Zealand?",
                Options = new() { "United Kingdom", "Japan", "South Korea", "Israel" },
                CorrectIndex = 0,
                CorrectAnswer = "United Kingdom (land area: ~243,000 km² vs NZ's ~268,000 km²)",
                GroupId = group.Id
            },
            new Quiz {
                Question = "Which language was originally developed by statisticians?",
                Options = new() { "Python", "C++", "R", "Java" },
                CorrectIndex = 2,
                CorrectAnswer = "R (created by statisticians Ross Ihaka and Robert Gentleman at the University of Auckland)",
                GroupId = group.Id
            },
            new Quiz {
                Question = "What kind of native mammal is NOT found in New Zealand?",
                Options = new() { "Bat", "Mouse", "Kangaroo", "Land-dwelling mammal" },
                CorrectIndex = 3,
                CorrectAnswer = "Land-dwelling mammal (NZ has only native bats)",
                GroupId = group.Id
            },
            new Quiz {
                Question = "What does the 'au' in 'Auckland' likely come from in Māori?",
                Options = new() { "Light", "Smoke", "Sky", "Mountain" },
                CorrectIndex = 1,
                CorrectAnswer = "Smoke (from 'Tamaki Makaurau' — 'desired by many for its smoke')",
                GroupId = group.Id
            },
            new Quiz {
                Question = "Which University of Auckland building has a rooftop garden?",
                Options = new() { "OGGB (Business School)", "General Library", "Science Centre", "Engineering Building" },
                CorrectIndex = 0,
                CorrectAnswer = "OGGB (the Owen G Glenn Building has a well-known rooftop garden)",
                GroupId = group.Id
            },
            new Quiz {
                Question = "Which of the following birds is flightless and native to NZ?",
                Options = new() { "Emu", "Cassowary", "Kiwi", "Puffin" },
                CorrectIndex = 2,
                CorrectAnswer = "Kiwi (New Zealand’s national symbol and a nocturnal, flightless bird)",
                GroupId = group.Id
            },
            new Quiz {
                Question = "Which of these sports was invented in New Zealand?",
                Options = new() { "Bungee Jumping", "Surfing", "Zorbing", "Cricket" },
                CorrectIndex = 2,
                CorrectAnswer = "Zorbing (originated in Rotorua, NZ in the 1990s)",
                GroupId = group.Id
            },
            new Quiz {
                Question = "Which city is closest in distance to Auckland?",
                Options = new() { "Melbourne", "Singapore", "Sydney", "Honolulu" },
                CorrectIndex = 2,
                CorrectAnswer = "Sydney (distance: ~2,155 km vs Singapore ~8,400 km)",
                GroupId = group.Id
            }
        };

        db.Quizzes.AddRange(quizzes);
        db.SaveChanges();
    }
}


app.MapGet("/groups", async (QuizDbContext db) =>
{
    var groups = await db.QuizGroups.ToListAsync();
    return Results.Ok(groups);
});

app.MapPost("/group", async (QuizGroup group, QuizDbContext db) =>
{
    db.QuizGroups.Add(group);
    await db.SaveChangesAsync();
    return Results.Created($"/group/{group.Id}", group);
});

app.MapDelete("/group/{id}", async (int id, QuizDbContext db) =>
{
    var group = await db.QuizGroups.FindAsync(id);
    if (group == null) return Results.NotFound();
    db.QuizGroups.Remove(group);
    await db.SaveChangesAsync();
    return Results.Ok();
});

app.MapPost("/group/{id}/session/start", async (int id, QuizDbContext db) =>
{
    var group = await db.QuizGroups.Include(g => g.Sessions).FirstOrDefaultAsync(g => g.Id == id);
    if (group == null) return Results.NotFound("Group not found");

    // 限制为最多 3 个 session
    var sessions = group.Sessions.OrderByDescending(s => s.StartTime).ToList();
    if (sessions.Count >= 3)
    {
        db.QuizSessions.RemoveRange(sessions.Skip(2));
    }

    // ✅ 给用户客户端一点准备时间（比如加载题目、动画）
    var newSession = new QuizSession
    {
        GroupId = id,
        StartTime = DateTimeOffset.UtcNow.AddSeconds(10)
    };

    db.QuizSessions.Add(newSession);
    await db.SaveChangesAsync();
    Console.WriteLine($"Saved StartTime: {newSession.StartTime:o}");


    return Results.Ok(new { sessionId = newSession.Id, startTime = newSession.StartTime });
});


app.MapGet("/session/{id}", async (int id, QuizDbContext db) =>
{
    var session = await db.QuizSessions
        .Include(s => s.Group)
        .ThenInclude(g => g.Quizzes)
        .FirstOrDefaultAsync(s => s.Id == id);

    if (session == null)
        return Results.NotFound();

    // StartTime 已经是 DateTimeOffset (UTC)，直接按 ISO 8601 格式输出
    var utcTime = session.StartTime.ToString("o");
    Console.WriteLine($"Returned StartTime: {utcTime}");

    return Results.Ok(new
    {
        session.Id,
        StartTime = utcTime,
        Quizzes = session.Group.Quizzes.Select(q => new
        {
            q.Id,
            q.Question,
            q.Options,
            q.CorrectAnswer
        }).ToList()
    });
});



app.MapPost("/answer", async (Answer newAnswer, QuizDbContext db) =>
{
    var quiz = await db.Quizzes.FindAsync(newAnswer.QuizId);
    if (quiz == null) return Results.NotFound("Quiz not found");
    if (!quiz.Options.Contains(newAnswer.SelectedOption))
        return Results.BadRequest("Invalid option");

    var exists = await db.Answers.AnyAsync(a =>
        a.QuizId == newAnswer.QuizId &&
        a.SessionId == newAnswer.SessionId &&
        a.UserId == newAnswer.UserId);

    if (exists) return Results.BadRequest("Already answered");

    db.Answers.Add(newAnswer);
    await db.SaveChangesAsync();

    var results = await db.Answers
        .Where(a => a.QuizId == newAnswer.QuizId && a.SessionId == newAnswer.SessionId)
        .GroupBy(a => a.SelectedOption)
        .ToDictionaryAsync(g => g.Key, g => g.Count());

    foreach (var opt in quiz.Options)
        results.TryAdd(opt, 0);

    return Results.Ok(new
    {
        message = "Answered!",
        results,
        correctOption = quiz.Options[quiz.CorrectIndex]  // ✅ 可选：返回正确答案用于回顾界面
    });
});


app.MapGet("/session/{id}/summary", async (int id, QuizDbContext db) =>
{
    // 获取当前 session 及其题目（确保顺序一致）
    var session = await db.QuizSessions
        .Include(s => s.Group)
        .ThenInclude(g => g.Quizzes)
        .FirstOrDefaultAsync(s => s.Id == id);

    if (session == null || session.Group.Quizzes.Count == 0)
        return Results.NotFound("No quizzes found for this session.");

    var quizzes = session.Group.Quizzes.OrderBy(q => q.Id).ToList();
    var quizMap = quizzes.ToDictionary(q => q.Id, q => q);  // ✅ 用来访问 CorrectIndex

    // 获取所有答题记录
    var answers = await db.Answers
        .Where(a => a.SessionId == id)
        .ToListAsync();

    // 分组统计每个用户的答题记录
    var summary = answers
        .GroupBy(a => new { a.UserId, a.Avatar })
        .Select(g =>
        {
            var userAnswers = g.ToList();

            var scoreList = quizzes.Select(q =>
            {
                var userAnswer = userAnswers.FirstOrDefault(a => a.QuizId == q.Id);
                var correctOption = q.Options[q.CorrectIndex];
                return (userAnswer != null && userAnswer.SelectedOption == correctOption) ? 1 : 0;
            }).ToList();

            return new
            {
                userId = g.Key.UserId,
                avatar = g.Key.Avatar,
                correct = scoreList.Sum(),
                total = scoreList.Count,
                scores = scoreList
            };
        })
        .OrderByDescending(x => x.correct)
        .ThenBy(x => x.userId)
        .ToList();

    return Results.Ok(summary);
});



app.MapGet("/current-session", async (QuizDbContext db) =>
{
    var session = await db.QuizSessions
        .OrderByDescending(s => s.StartTime)  // 或使用 IsActive 字段
        .Include(s => s.Group)
        .ThenInclude(g => g.Quizzes)
        .FirstOrDefaultAsync();

    if (session == null) return Results.NotFound();

    return Results.Ok(new
    {
        sessionId = session.Id,
        startTime = session.StartTime,
        quizzes = session.Group.Quizzes.Select(q => new {
            q.Id,
            q.Question,
            q.Options,
            q.CorrectAnswer
        })
    });
});

app.MapPost("/simulate-vote", async (HttpContext context) =>
{
    try
    {
        var body = await new StreamReader(context.Request.Body).ReadToEndAsync();
        var json = System.Text.Json.JsonDocument.Parse(body);
        int sessionId = json.RootElement.GetProperty("sessionId").GetInt32();

        var psi = new ProcessStartInfo
        {
            FileName = "node",
            Arguments = $"simulate-votes.js {sessionId}",
            WorkingDirectory = Path.Combine(Directory.GetParent(Directory.GetCurrentDirectory())!.FullName, "frontend"),
            RedirectStandardOutput = true,
            RedirectStandardError = true,
            UseShellExecute = false,
            CreateNoWindow = true
        };

        var proc = Process.Start(psi);

        // 读取输出（推荐异步）
        string stdout = await proc.StandardOutput.ReadToEndAsync();
        string stderr = await proc.StandardError.ReadToEndAsync();

        Console.WriteLine("=== simulate-votes.js stdout ===");
        Console.WriteLine(stdout);
        Console.WriteLine("=== simulate-votes.js stderr ===");
        Console.WriteLine(stderr);

        return Results.Ok(new { message = "Vote simulation started." });
    }
    catch (Exception ex)
    {
        Console.WriteLine("=== Simulation error ===");
        Console.WriteLine(ex.ToString());
        return Results.Problem("Simulation failed on backend.");
    }
});



app.MapGet("/quiz/{id}/results", async (int id, int sessionId, QuizDbContext db) =>
{
    var quiz = await db.Quizzes.FindAsync(id);
    if (quiz == null) return Results.NotFound();

    var answers = await db.Answers
        .Where(a => a.QuizId == id && a.SessionId == sessionId)
        .Select(a => new { a.SelectedOption, a.UserId, a.Avatar })
        .ToListAsync();

    var grouped = answers
        .GroupBy(a => a.SelectedOption)
        .ToDictionary(
            g => g.Key,
            g => g.Select(a => new { a.UserId, a.Avatar }).ToList()
        );

    // 补齐没有投票的选项
    foreach (var opt in quiz.Options)
    {
        if (!grouped.ContainsKey(opt))
        {
            grouped[opt] = new[] { new { UserId = (string?)null, Avatar = (string?)null } }.ToList();
            grouped[opt].Clear();
        }
    }

    return Results.Ok(grouped);
});


app.MapPost("/group/{id}/quizzes", async (int id, List<Quiz> quizzes, QuizDbContext db) =>
{
    var group = await db.QuizGroups.FindAsync(id);
    if (group == null) return Results.NotFound("Group not found");

    foreach (var quiz in quizzes)
    {
        quiz.GroupId = group.Id;

        // 不再自动覆盖 CorrectAnswer（它是前端用于展示说明的字段）
        if (quiz.CorrectIndex < 0 || quiz.CorrectIndex >= quiz.Options.Count)
            return Results.BadRequest("CorrectIndex is out of range");
    }

    db.Quizzes.AddRange(quizzes);
    await db.SaveChangesAsync();
    return Results.Ok(new { added = quizzes.Count });
});

app.Run();