-- Sample data - Users will be created via API signup
-- Password for all test users: test123
-- Note: Sample data loading is disabled, use register-users script instead

INSERT INTO stores (name, email, address, owner_id) VALUES
('Pizza Palace Restaurant', 'pizzapalace@stores.com', '123 Main Street, New York, NY 10001', 2),
('Tech Hub Electronics Store', 'techhub@stores.com', '456 Oak Avenue, San Francisco, CA 94102', 2),
('Coffee Corner Cafe Shop', 'coffeecorner@stores.com', '789 Pine Road, Los Angeles, CA 90001', 3),
('Fashion Forward Boutique', 'fashionforward@stores.com', '321 Elm Street, Chicago, IL 60601', 3),
('Book Haven Library Store', 'bookhaven@stores.com', '654 Maple Drive, Boston, MA 02101', 2);

INSERT INTO ratings (user_id, store_id, rating, comment) VALUES
(4, 1, 5, 'Amazing pizza! Best in the city. Highly recommend!'),
(4, 2, 4, 'Great selection, good prices. Customer service was helpful.'),
(5, 1, 4, 'Loved the atmosphere and service. Will visit again.'),
(5, 3, 5, 'Best coffee I have had! Very friendly staff.'),
(4, 3, 4, 'Nice place to relax with excellent pastries.'),
(5, 5, 5, 'Excellent book selection and knowledgeable staff.'),
(4, 5, 4, 'Good variety, friendly owners. Great ambiance.'),
(6, 1, 5, 'Outstanding pizza quality. Perfect toppings combination.'),
(6, 2, 3, 'Good electronics store. Some items a bit overpriced.'),
(6, 4, 4, 'Nice clothing options. Very professional staff.');
