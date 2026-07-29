import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';

export function ensureSampleDatabase(): string {
  const tmpDir = path.join(process.cwd(), 'tmp', 'databases');
  if (!fs.existsSync(tmpDir)) {
    fs.mkdirSync(tmpDir, { recursive: true });
  }

  const sampleDbPath = path.join(tmpDir, 'sample_ecommerce.db');

  if (!fs.existsSync(sampleDbPath)) {
    const db = new Database(sampleDbPath);

    // Create tables
    db.exec(`
      CREATE TABLE IF NOT EXISTS customers (
        customer_id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        email TEXT UNIQUE NOT NULL,
        country TEXT NOT NULL,
        total_orders INTEGER DEFAULT 0,
        total_spent REAL DEFAULT 0.0,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS products (
        product_id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        category TEXT NOT NULL,
        price REAL NOT NULL,
        stock_quantity INTEGER DEFAULT 0
      );

      CREATE TABLE IF NOT EXISTS employees (
        employee_id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        role TEXT NOT NULL,
        department TEXT NOT NULL,
        salary REAL NOT NULL,
        orders_handled INTEGER DEFAULT 0
      );

      CREATE TABLE IF NOT EXISTS orders (
        order_id INTEGER PRIMARY KEY AUTOINCREMENT,
        customer_id INTEGER NOT NULL,
        employee_id INTEGER NOT NULL,
        order_date TEXT DEFAULT CURRENT_TIMESTAMP,
        total_amount REAL NOT NULL,
        status TEXT NOT NULL,
        FOREIGN KEY (customer_id) REFERENCES customers (customer_id),
        FOREIGN KEY (employee_id) REFERENCES employees (employee_id)
      );

      CREATE TABLE IF NOT EXISTS order_items (
        item_id INTEGER PRIMARY KEY AUTOINCREMENT,
        order_id INTEGER NOT NULL,
        product_id INTEGER NOT NULL,
        quantity INTEGER NOT NULL,
        unit_price REAL NOT NULL,
        FOREIGN KEY (order_id) REFERENCES orders (order_id),
        FOREIGN KEY (product_id) REFERENCES products (product_id)
      );
    `);

    // Insert sample customers
    const insertCustomer = db.prepare(`
      INSERT INTO customers (name, email, country, total_orders, total_spent) VALUES (?, ?, ?, ?, ?)
    `);
    const customersData = [
      ['Alice Smith', 'alice@example.com', 'USA', 8, 1250.50],
      ['Bob Johnson', 'bob@example.com', 'Canada', 3, 450.00],
      ['Charlie Brown', 'charlie@example.com', 'UK', 12, 3400.75],
      ['Diana Prince', 'diana@example.com', 'USA', 6, 980.20],
      ['Ethan Hunt', 'ethan@example.com', 'Germany', 2, 199.99],
      ['Fiona Gallagher', 'fiona@example.com', 'Ireland', 15, 4120.00],
      ['George Clark', 'george@example.com', 'Australia', 4, 620.00],
      ['Hannah Abbott', 'hannah@example.com', 'USA', 9, 1890.30],
    ];
    for (const c of customersData) {
      insertCustomer.run(...c);
    }

    // Insert sample products
    const insertProduct = db.prepare(`
      INSERT INTO products (title, category, price, stock_quantity) VALUES (?, ?, ?, ?)
    `);
    const productsData = [
      ['UltraBook Pro 15', 'Electronics', 1299.99, 45],
      ['Wireless Noise-Canceling Headphones', 'Audio', 199.99, 120],
      ['Ergonomic Office Chair', 'Furniture', 249.50, 30],
      ['Mechanical RGB Keyboard', 'Peripherals', 89.99, 85],
      ['4K Ultra HD Monitor 27"', 'Electronics', 349.00, 60],
      ['Smart Fitness Watch v2', 'Wearables', 149.95, 110],
      ['USB-C Multi-Port Hub', 'Accessories', 39.99, 200],
    ];
    for (const p of productsData) {
      insertProduct.run(...p);
    }

    // Insert sample employees
    const insertEmployee = db.prepare(`
      INSERT INTO employees (name, role, department, salary, orders_handled) VALUES (?, ?, ?, ?, ?)
    `);
    const employeesData = [
      ['Sarah Connor', 'Account Executive', 'Sales', 75000.00, 42],
      ['John Matrix', 'Support Lead', 'Customer Success', 62000.00, 88],
      ['Ellen Ripley', 'Logistics Coordinator', 'Operations', 68000.00, 115],
      ['James Bond', 'Sales Representative', 'Sales', 82000.00, 54],
    ];
    for (const e of employeesData) {
      insertEmployee.run(...e);
    }

    // Insert sample orders
    const insertOrder = db.prepare(`
      INSERT INTO orders (customer_id, employee_id, order_date, total_amount, status) VALUES (?, ?, ?, ?, ?)
    `);
    const ordersData = [
      [1, 1, '2024-01-15 10:30:00', 1499.98, 'Completed'],
      [3, 2, '2024-01-18 14:15:00', 349.00, 'Completed'],
      [6, 3, '2024-02-01 09:00:00', 1299.99, 'Shipped'],
      [4, 1, '2024-02-10 16:45:00', 289.98, 'Completed'],
      [1, 4, '2024-03-05 11:20:00', 249.50, 'Completed'],
      [8, 2, '2024-03-12 13:10:00', 899.95, 'Processing'],
      [2, 3, '2024-03-20 15:30:00', 199.99, 'Completed'],
      [6, 1, '2024-04-02 08:45:00', 2599.98, 'Shipped'],
    ];
    for (const o of ordersData) {
      insertOrder.run(...o);
    }

    db.close();
  }

  return sampleDbPath;
}
