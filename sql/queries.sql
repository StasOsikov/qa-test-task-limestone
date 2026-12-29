-- W3Schools Try-It editor database (Customers, Orders, OrderDetails, Products, Shippers).

-- 1. Customers that used United Package: one row per customer, number of such orders
--    and their total value (quantity x product price), highest value first.
--    COUNT(DISTINCT ...) because the join to OrderDetails repeats an order once per
--    order line; a plain COUNT would count lines, not orders.
--    Grouping by CustomerID keeps two customers with the same name apart.
SELECT c.CustomerName,
       c.Country,
       COUNT(DISTINCT o.OrderID)    AS OrdersCount,
       SUM(od.Quantity * p.Price)   AS TotalValue
FROM Customers c
JOIN Orders o        ON o.CustomerID = c.CustomerID
JOIN Shippers s      ON s.ShipperID = o.ShipperID
JOIN OrderDetails od ON od.OrderID = o.OrderID
JOIN Products p      ON p.ProductID = od.ProductID
WHERE s.ShipperName = 'United Package'
GROUP BY c.CustomerID, c.CustomerName, c.Country
ORDER BY TotalValue DESC;

-- 2. Customers who placed at least one order but never used United Package.
--    "Never" is a statement about the customer, not about a single order, so filtering
--    orders with ShipperID <> ... would be wrong: it keeps anyone who used another
--    shipper at least once. Hence EXISTS (has orders) AND NOT EXISTS (none via United Package).
--    The shipper is matched by name, not by a hardcoded id.
SELECT c.CustomerName,
       c.Country
FROM Customers c
WHERE EXISTS (
        SELECT 1
        FROM Orders o
        WHERE o.CustomerID = c.CustomerID
      )
  AND NOT EXISTS (
        SELECT 1
        FROM Orders o
        JOIN Shippers s ON s.ShipperID = o.ShipperID
        WHERE o.CustomerID = c.CustomerID
          AND s.ShipperName = 'United Package'
      )
ORDER BY c.CustomerName;
