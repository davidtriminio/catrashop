using Catrashop.Modules.Inventory.Application.Abstractions;
using Catrashop.Modules.Inventory.Application.Services;
using Catrashop.Modules.Inventory.Domain;
using Xunit;

namespace Catrashop.Modules.Inventory.Tests;

public class InventoryTrackingServiceTests
{
    private sealed class FakeItems(params string[] existing) : IInventoryItemRepository
    {
        public List<InventoryItem> Added { get; } = [];
        public void Add(InventoryItem item) => Added.Add(item);
        public Task<bool> ExistsAsync(string sku, CancellationToken ct = default) =>
            Task.FromResult(existing.Contains(sku) || Added.Any(i => i.Sku == sku));
        public Task<InventoryItem?> GetBySkuAsync(string sku, CancellationToken ct = default) => Task.FromResult<InventoryItem?>(null);
        public Task<IReadOnlyList<InventoryItem>> GetBySkusAsync(IReadOnlyCollection<string> skus, CancellationToken ct = default) =>
            Task.FromResult<IReadOnlyList<InventoryItem>>([]);
        public Task<IReadOnlyList<InventoryItem>> GetByReservationReferenceAsync(Guid reference, CancellationToken ct = default) =>
            Task.FromResult<IReadOnlyList<InventoryItem>>([]);
    }

    private sealed class FakeUnitOfWork : IInventoryUnitOfWork
    {
        public int Saves { get; private set; }
        public Task<int> SaveChangesAsync(CancellationToken cancellationToken = default) { Saves++; return Task.FromResult(1); }
    }

    [Fact]
    public async Task Creates_zero_stock_records_for_untracked_skus_only()
    {
        var items = new FakeItems("TEE-S");
        var uow = new FakeUnitOfWork();

        await new InventoryTrackingService(items, uow, TimeProvider.System)
            .EnsureTrackedAsync(["tee-s", " tee-m ", "TEE-M", "TEE-L"]);

        Assert.Equal(["TEE-M", "TEE-L"], items.Added.Select(i => i.Sku));
        Assert.All(items.Added, i => Assert.Equal(0, i.AvailableQuantity));
        Assert.Equal(1, uow.Saves);
    }

    [Fact]
    public async Task Does_not_save_when_everything_is_already_tracked()
    {
        var uow = new FakeUnitOfWork();

        await new InventoryTrackingService(new FakeItems("A"), uow, TimeProvider.System).EnsureTrackedAsync(["a"]);

        Assert.Equal(0, uow.Saves);
    }
}
