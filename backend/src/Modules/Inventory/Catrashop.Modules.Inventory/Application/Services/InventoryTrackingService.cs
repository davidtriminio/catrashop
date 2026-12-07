using Catrashop.Modules.Inventory.Application.Abstractions;
using Catrashop.Modules.Inventory.Contracts;
using Catrashop.Modules.Inventory.Domain;

namespace Catrashop.Modules.Inventory.Application.Services;

/// <summary>Implements the public <see cref="IInventoryTracking"/>: zero-stock records for SKUs that are not tracked yet.</summary>
public sealed class InventoryTrackingService : IInventoryTracking
{
    /// <summary>Same default the admin form used for "low stock" when tracking a SKU by hand.</summary>
    public const int DefaultLowStockThreshold = 5;

    private readonly IInventoryItemRepository _items;
    private readonly IInventoryUnitOfWork _unitOfWork;
    private readonly TimeProvider _clock;

    public InventoryTrackingService(IInventoryItemRepository items, IInventoryUnitOfWork unitOfWork, TimeProvider clock)
    {
        _items = items;
        _unitOfWork = unitOfWork;
        _clock = clock;
    }

    public async Task EnsureTrackedAsync(IReadOnlyCollection<string> skus, CancellationToken ct = default)
    {
        var added = false;
        foreach (var sku in skus.Select(s => s.Trim().ToUpperInvariant()).Where(s => s.Length > 0).Distinct())
        {
            if (await _items.ExistsAsync(sku, ct))
                continue;
            _items.Add(InventoryItem.Create(sku, 0, DefaultLowStockThreshold, _clock.GetUtcNow()));
            added = true;
        }

        if (added)
            await _unitOfWork.SaveChangesAsync(ct);
    }
}
