import pytest

from app.domain.errors import InsufficientStockError
from app.domain.fifo import allocate, stock_on
from app.domain.metrics import Metrics, total
from app.domain.operations import Receipt, Sale


def receipt(id, day, qty, unit_cost):
    return Receipt(1, f"2026-12-{day:02}", qty, unit_cost, id, "Товар А", qty)


def sale(id, day, qty):
    return Sale(
        id=id,
        product_id=1,
        product_name="Товар А",
        marketplace="ozon",
        sold_on=f"2026-12-{day:02}",
        qty=qty,
        unit_price=1500,
        commission=0,
        logistics=0,
        ads=0,
    )


RECEIPTS = [receipt(1, 1, 1, 800), receipt(2, 3, 3, 1000)]
SALES = [sale(1, 5, 2), sale(2, 6, 1)]


def lots(receipts, sales):
    return [(a.sale_id, a.receipt_id, a.qty) for a in allocate(receipts, sales)]


def cogs(receipts, sales, sale_id):
    return sum(a.cost for a in allocate(receipts, sales) if a.sale_id == sale_id)


def test_brief_reference():
    assert lots(RECEIPTS, SALES) == [(1, 1, 1), (1, 2, 1), (2, 2, 1)]
    assert (cogs(RECEIPTS, SALES, 1), cogs(RECEIPTS, SALES, 2)) == (1800, 1000)


def test_input_order_does_not_matter():
    assert lots(RECEIPTS[::-1], SALES[::-1]) == lots(RECEIPTS, SALES)


def test_backdated_receipt_changes_cost():
    receipts = [*RECEIPTS, receipt(3, 2, 1, 900)]
    assert (cogs(receipts, SALES, 1), cogs(receipts, SALES, 2)) == (1700, 1000)


def test_same_day_receipt_is_available_but_later_is_not():
    assert lots([receipt(1, 5, 1, 800)], [sale(1, 5, 1)]) == [(1, 1, 1)]
    with pytest.raises(InsufficientStockError):
        allocate([receipt(1, 6, 1, 800)], [sale(1, 5, 1)])


def test_oversell_names_product_date_and_missing_quantity():
    with pytest.raises(InsufficientStockError) as error:
        allocate(RECEIPTS, [sale(1, 5, 6)])
    assert error.value.message == "Товар А: на 05.12.2026 не хватает 2 шт."


def test_sale_that_breaks_a_later_one_reports_the_later_one():
    with pytest.raises(InsufficientStockError) as error:
        allocate(RECEIPTS, [*SALES, sale(3, 5, 2)])
    assert error.value.message == "Товар А: на 06.12.2026 не хватает 1 шт."


def test_stock_on_date_ignores_later_operations():
    def left(day):
        return [(r.id, r.qty_left) for r in stock_on(RECEIPTS, SALES, f"2026-12-{day:02}")]

    assert left(2) == [(1, 1)]
    assert left(5) == [(1, 0), (2, 2)]
    assert left(31) == [(1, 0), (2, 1)]


def test_metrics_add_up_and_margin_is_null_without_revenue():
    row = Metrics(units=2, revenue=3000, cogs=1800, commission=300, logistics=100, ads=150)
    assert (row.expenses, row.profit, row.margin) == (550, 650, 0.2167)
    assert total([row, row]).profit == 1300
    assert total([]).margin is None
