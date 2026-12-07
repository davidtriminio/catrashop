using Catrashop.Modules.Catalog.Contracts;
using Catrashop.Modules.Inventory.Contracts;

namespace Catrashop.Api.Integration;

/// <summary>
/// Once at startup, creates a zero-stock inventory record for every catalog SKU that has none (products created before
/// tracking was automatic). Idempotent and best effort: a database that is not migrated yet just logs and moves on.
/// </summary>
public sealed class InventoryBackfill(IServiceScopeFactory scopes, ILogger<InventoryBackfill> logger) : BackgroundService
{
    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        try
        {
            await using var scope = scopes.CreateAsyncScope();
            var skus = await scope.ServiceProvider.GetRequiredService<IProductCatalogQuery>().GetAllSkusAsync(stoppingToken);
            await scope.ServiceProvider.GetRequiredService<IInventoryTracking>().EnsureTrackedAsync(skus, stoppingToken);
        }
        catch (Exception ex) when (ex is not OperationCanceledException)
        {
            logger.LogWarning(ex, "Inventory backfill skipped");
        }
    }
}
