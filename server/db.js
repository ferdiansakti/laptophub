import mysql from 'mysql2/promise';
import bcrypt from 'bcryptjs';

const pool = mysql.createPool({
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'laptophub',
  waitForConnections: true,
  connectionLimit: Number(process.env.DB_CONNECTION_LIMIT || 10),
  queueLimit: 0,
  charset: 'utf8mb4'
});

export async function initializeDatabase() {
  const connection = await pool.getConnection();
  try {
    await connection.query(`
      CREATE TABLE IF NOT EXISTS users (
        id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(120) NOT NULL,
        email VARCHAR(190) NOT NULL UNIQUE,
        password_hash VARCHAR(255) NOT NULL,
        role ENUM('admin','teknisi') NOT NULL DEFAULT 'teknisi',
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);
    await connection.query(`
      CREATE TABLE IF NOT EXISTS products (
        id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
        sku VARCHAR(40) NOT NULL UNIQUE,
        brand VARCHAR(80) NOT NULL,
        model VARCHAR(120) NOT NULL,
        processor VARCHAR(120) NOT NULL,
        ram_gb INT NOT NULL,
        storage_gb INT NOT NULL,
        storage_type VARCHAR(20) NOT NULL DEFAULT 'SSD',
        gpu VARCHAR(120) NOT NULL DEFAULT 'Integrated',
        screen_inches DECIMAL(4,1) NOT NULL DEFAULT 14.0,
        \`condition\` ENUM('Baru','Bekas') NOT NULL,
        price BIGINT UNSIGNED NOT NULL DEFAULT 0,
        stock INT UNSIGNED NOT NULL DEFAULT 0,
        description TEXT NOT NULL,
        image_url VARCHAR(1000) NOT NULL DEFAULT '',
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX idx_products_brand (brand),
        INDEX idx_products_condition (\`condition\`),
        INDEX idx_products_updated (updated_at)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);
    await connection.query(`
      CREATE TABLE IF NOT EXISTS ai_history (
        id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
        user_id BIGINT UNSIGNED NULL,
        kind VARCHAR(40) NOT NULL,
        prompt LONGTEXT NOT NULL,
        response LONGTEXT NOT NULL,
        model VARCHAR(120) NOT NULL,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        INDEX idx_ai_history_user_created (user_id, created_at),
        CONSTRAINT fk_ai_history_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    await connection.query(`
      CREATE TABLE IF NOT EXISTS product_images (
        product_id BIGINT UNSIGNED NOT NULL PRIMARY KEY,
        image_data LONGBLOB NOT NULL,
        mime_type VARCHAR(100) NOT NULL,
        file_name VARCHAR(255) NOT NULL,
        updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        CONSTRAINT fk_product_images_product FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    // Create the first administrator only when no users exist. No demo account or demo products are seeded.
    const [users] = await connection.execute('SELECT COUNT(*) AS n FROM users');
    if (Number(users[0].n) === 0) {
      const email = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
      const password = process.env.ADMIN_PASSWORD || '';
      if (!email || password.length < 12) {
        throw new Error('Database users masih kosong. Atur ADMIN_EMAIL dan ADMIN_PASSWORD (minimal 12 karakter) di .env untuk membuat administrator pertama.');
      }
      await connection.execute(
        'INSERT INTO users (name,email,password_hash,role) VALUES (?,?,?,?)',
        [process.env.ADMIN_NAME || 'Administrator LaptopHub', email, await bcrypt.hash(password, 12), 'admin']
      );
      console.log(`Initial administrator created: ${email}`);
    }
  } finally {
    connection.release();
  }
}

export default pool;
