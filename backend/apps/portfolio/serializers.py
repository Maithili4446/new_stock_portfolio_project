from rest_framework import serializers
from .models import Portfolio, PortfolioStock
from apps.stocks.models import Stock
from services.stock_service import get_live_quote


# Module-level cache shared across serializer instances within a single request
_request_live_price_cache = {}


def _get_cached_live_price(symbol):
    """Fetch live price from yfinance with caching to avoid duplicate API calls."""
    global _request_live_price_cache
    if symbol not in _request_live_price_cache:
        quote = get_live_quote(symbol)
        _request_live_price_cache[symbol] = quote.get('price') if quote else None
    return _request_live_price_cache.get(symbol)


class PortfolioStockSerializer(serializers.ModelSerializer):
    stock_id = serializers.IntegerField(source='stock.id', read_only=True)
    symbol = serializers.CharField(source='stock.symbol', read_only=True)
    name = serializers.CharField(source='stock.name', read_only=True)
    pe_ratio = serializers.DecimalField(source='stock.pe_ratio', max_digits=10, decimal_places=2, required=False, allow_null=True)
    price = serializers.SerializerMethodField()

    class Meta:
        model = PortfolioStock
        fields = ['id', 'stock_id', 'symbol', 'name', 'pe_ratio', 'price', 'quantity', 'purchase_price', 'purchase_date']

    def get_price(self, obj):
        symbol = obj.stock.symbol
        live_price = _get_cached_live_price(symbol)
        if live_price is not None:
            return float(live_price)
        # Fallback to latest stored price
        latest_stored = obj.stock.prices.order_by('-date').first()
        if latest_stored:
            return float(latest_stored.close_price)
        return None


class PortfolioSerializer(serializers.ModelSerializer):
    stocks = PortfolioStockSerializer(source='holdings', many=True, read_only=True)
    total_value = serializers.SerializerMethodField()

    class Meta:
        model = Portfolio
        fields = ['id', 'name', 'description', 'created_at', 'updated_at', 'stocks', 'total_value']

    def get_total_value(self, obj):
        global _request_live_price_cache
        _request_live_price_cache = {}  # Reset cache per portfolio serialization

        total = 0
        for h in obj.holdings.all():
            qty = h.quantity or 0
            symbol = h.stock.symbol

            latest_price = _get_cached_live_price(symbol)

            if latest_price is None:
                latest_stored = h.stock.prices.order_by('-date').first()
                if latest_stored:
                    latest_price = float(latest_stored.close_price)

            if latest_price is None:
                latest_price = float(h.purchase_price or 0)

            total += float(latest_price) * qty
        return round(total, 2)
