const mysql = require('mysql2');

// إعداد الاتصال بقاعدة البيانات (بدون تحديد قاعدة البيانات هنا)
const connection = mysql.createConnection({
  host: 'localhost',
  user: 'root', // استخدم اسم المستخدم الخاص بك
  password: '',
  multipleStatements: true,  // استخدم كلمة المرور الخاصة بك
});

// سكربتات SQL لإنشاء قاعدة البيانات والجداول
const createDatabase = `CREATE DATABASE IF NOT EXISTS new_node_project_db;`;
const useDatabase = `USE new_node_project_db;`;
const createTables = `
CREATE TABLE IF NOT EXISTS blogs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    short_description TEXT,
    image VARCHAR(255),
    view INT DEFAULT 0,
    type ENUM('تغذية و حمية', 'لياقة بدنية', 'صحة عقلية و نفسية', 'طب أعشاب', 'نمط حياة صحي', 'أبحاث ودراسات صحية') NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS services (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    image VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);


CREATE TABLE IF NOT EXISTS product_images (
id INT AUTO_INCREMENT PRIMARY KEY,
product_id INT,
image VARCHAR(255),
FOREIGN KEY (product_id) REFERENCES product(id)
            );

CREATE TABLE IF NOT EXISTS cart (
    id INT AUTO_INCREMENT PRIMARY KEY,
    product_id INT,
    fcm_token VARCHAR(255),
    discount DECIMAL(5, 2),
    main_price DECIMAL(10, 2),
    total_price DECIMAL(10, 2),
    name VARCHAR(255),
    phone_number VARCHAR(15),
    another_phonenumber VARCHAR(15),
    address TEXT,
    place VARCHAR(255),
    email VARCHAR(255),
    FOREIGN KEY (product_id) REFERENCES products(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS emails (
    id INT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(255) NOT NULL,
    status ENUM('active', 'inactive') DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS products (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description VARCHAR(255) NOT NULL,
    price DECIMAL(10, 2) NOT NULL CHECK (price >= 0),
    stock INT DEFAULT 0,
    discount DECIMAL(5, 2) DEFAULT 0 CHECK (discount >= 0 AND discount <= 100),
    final_price DECIMAL(10, 2) GENERATED ALWAYS AS (price - (price * discount / 100)) STORED,
    category_id INT NOT NULL,
    expired_at DATETIME,
    featured BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    image VARCHAR(255)
);

CREATE TABLE IF NOT EXISTS reviews (
  id INT AUTO_INCREMENT PRIMARY KEY,
  product_id INT,
  review_text TEXT,
  user_id INT,
  stars INT,
  fcm_token VARCHAR(255),
  FOREIGN KEY (product_id) REFERENCES products(id)
);
ALTER TABLE products ADD COLUMN stock INT DEFAULT 0;


`

  ;

// تنفيذ إنشاء قاعدة البيانات
connection.query(createDatabase, (err) => {
  if (err) {
    console.error('Error creating database:', err.message);
    return;
  }
  console.log('Database created successfully.');

  // تحديد قاعدة البيانات للاستخدام
  connection.changeUser({ database: 'new_node_project_db' }, (err) => {
    if (err) {
      console.error('Error switching to database:', err.message);
      return;
    }
    console.log('Switched to new_node_project_db database.');

    // تنفيذ إنشاء الجداول
    connection.query(createTables, (err) => {
      if (err) {

        console.error('Error executing script:', err);
        return;
      }
      console.log('Database and tables created successfully!');
      connection.end(); // إنهاء الاتصال بقاعدة البيانات
    })
  })
});
