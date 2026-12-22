-- Основной отчёт: показатели «товар × площадка» за период, границы включены.
-- Итоги и разрезы по товарам и по площадкам складываются из этих строк.
--
-- Расходы и партии сначала сворачиваются до одной строки на продажу и только потом
-- соединяются с продажами. Иначе продажа с тремя расходами и двумя партиями дала бы
-- шесть строк, и выручка завысилась бы в шесть раз.
--
-- Период выбирает уже рассчитанные продажи: fifo_allocations построены по всей истории.
WITH sale_expenses AS (
    SELECT
        sale_id,
        SUM(CASE WHEN kind = 'commission' THEN amount ELSE 0 END) AS commission,
        SUM(CASE WHEN kind = 'logistics'  THEN amount ELSE 0 END) AS logistics,
        SUM(CASE WHEN kind = 'ads'        THEN amount ELSE 0 END) AS ads
    FROM expenses
    WHERE sale_id IS NOT NULL
    GROUP BY sale_id
),
sale_cogs AS (
    SELECT
        a.sale_id,
        SUM(a.qty * r.unit_cost) AS cogs
    FROM fifo_allocations AS a
    JOIN receipts AS r ON r.id = a.receipt_id
    GROUP BY a.sale_id
)
SELECT
    s.product_id,
    p.name                         AS product_name,
    s.marketplace,
    SUM(s.qty)                     AS units,
    SUM(s.qty * s.unit_price)      AS revenue,
    SUM(COALESCE(c.cogs, 0))       AS cogs,
    SUM(COALESCE(e.commission, 0)) AS commission,
    SUM(COALESCE(e.logistics, 0))  AS logistics,
    SUM(COALESCE(e.ads, 0))        AS ads
FROM sales AS s
JOIN products AS p ON p.id = s.product_id
LEFT JOIN sale_expenses AS e ON e.sale_id = s.id
LEFT JOIN sale_cogs AS c ON c.sale_id = s.id
WHERE s.sold_on BETWEEN :period_start AND :period_end
GROUP BY s.product_id, p.name, s.marketplace
ORDER BY s.product_id, s.marketplace;
