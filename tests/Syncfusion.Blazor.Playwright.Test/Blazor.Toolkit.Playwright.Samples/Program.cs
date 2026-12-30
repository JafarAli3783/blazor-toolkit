using Blazor.Toolkit.Playwright.Samples.Components;
using Microsoft.AspNetCore.Localization;
using Syncfusion.Blazor.Toolkit;
using Syncfusion.Blazor.Toolkit;

var builder = WebApplication.CreateBuilder(args);

// Add services to the container.
builder.Services.AddRazorComponents()
    .AddInteractiveServerComponents();

// Add Syncfusion Blazor services
builder.Services.AddSyncfusionBlazorToolkit();
builder.Services.AddScoped<SfDialogService>();

var app = builder.Build();

// Configure the HTTP request pipeline.
if (!app.Environment.IsDevelopment())
{
    app.UseExceptionHandler("/Error", createScopeForErrors: true);
    // The default HSTS value is 30 days. You may want to change this for production scenarios, see https://aka.ms/aspnetcore-hsts.
    app.UseHsts();
}
app.UseStatusCodePagesWithReExecute("/not-found", createScopeForStatusCodePages: true);
app.UseHttpsRedirection();

// Request culture for visual baselines (?culture=de-DE). The default stays the process culture, so other pages are unchanged.
var supportedCultures = new[] { "en-US", "de-DE", "he-IL", "ar-SA" };
app.UseRequestLocalization(new RequestLocalizationOptions
{
    DefaultRequestCulture = new RequestCulture(System.Globalization.CultureInfo.CurrentCulture),
    SupportedCultures = supportedCultures.Select(c => new System.Globalization.CultureInfo(c)).ToArray(),
    SupportedUICultures = supportedCultures.Select(c => new System.Globalization.CultureInfo(c)).ToArray(),
});

app.UseAntiforgery();

app.MapStaticAssets();
app.MapRazorComponents<App>()
    .AddInteractiveServerRenderMode();

app.Run();
