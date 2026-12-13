using System.ClientModel;
using System.Runtime.CompilerServices;
using AGUI.Abstractions;
using AGUI.Server;
using Microsoft.Agents.AI;
using Microsoft.Agents.AI.Hosting.AGUI.AspNetCore;
using Microsoft.Extensions.AI;
using OpenAI;
using OpenAI.Chat;

var builder = WebApplication.CreateBuilder(args);

// 1. Abilita CORS per Angular in locale
builder.Services.AddCors(options =>
{
    options.AddDefaultPolicy(policy =>
        policy.WithOrigins("http://localhost:4200")
              .AllowAnyHeader()
              .AllowAnyMethod());
});

// 2. Registra i servizi AG-UI
builder.Services.AddAGUIServer();

var app = builder.Build();
app.UseCors();

// 3. Configura il client per l'API compatibile OpenAI del server Llama locale
var endpoint = builder.Configuration["LocalLlm:Endpoint"]
    ?? throw new InvalidOperationException("LocalLlm:Endpoint mancante.");
var model = builder.Configuration["LocalLlm:Model"]
    ?? throw new InvalidOperationException("LocalLlm:Model mancante.");

var openAiClient = new OpenAIClient(
    new ApiKeyCredential("not-required"),
    new OpenAIClientOptions { Endpoint = new Uri(endpoint) }
);

IChatClient baseClient = openAiClient
    .GetChatClient(model)
    .AsIChatClient();

ChatClient chatClient = openAiClient.GetChatClient(model);

const string A2uiSystemPrompt = """
Sei un agente che risponde ESCLUSIVAMENTE con un oggetto JSON valido in formato A2UI semplificato.
Nessun markdown, nessun testo fuori dal JSON.

Usa questo schema esatto:
{
  "surfaceId": "main",
  "root": "root-card",
  "components": [
    { "id": "root-card", "type": "Card", "children": ["title", "body", "btn1"] },
    { "id": "title", "type": "Text", "text": "Titolo", "variant": "h3" },
    { "id": "body", "type": "Text", "text": "Descrizione breve", "variant": "body" },
    { "id": "btn1", "type": "Button", "label": "Testo pulsante", "action": "nome_azione" }
  ]
}

Tipi consentiti: "Card" (con array "children"), "Text" (con "text" e "variant": "h3"|"body"), "Button" (con "label" e "action").
Rispondi sempre in italiano.
""";

app.MapPost("/a2ui", async (A2uiRequest req) =>
{
    var userInput = req.UserAction is not null
        ? $"L'utente ha cliccato il pulsante con action='{req.UserAction}'. Aggiorna la UI di conseguenza."
        : req.Prompt ?? "Mostra una card di benvenuto.";

    ChatCompletion completion = await chatClient.CompleteChatAsync(
        [
            new SystemChatMessage(A2uiSystemPrompt),
            new UserChatMessage(userInput)
        ],
        new ChatCompletionOptions
        {
            ResponseFormat = OpenAI.Chat.ChatResponseFormat.CreateJsonObjectFormat()
        }
    );

    return Results.Content(completion.Content[0].Text, "application/json");
});

app.Run("http://localhost:5000");

record A2uiRequest(string? Prompt, string? UserAction);