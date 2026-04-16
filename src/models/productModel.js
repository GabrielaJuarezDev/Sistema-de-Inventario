const { pool: db, isDbReady } = require("../config/db");
const memoryStore = require("./memoryStore");

async function getAllProducts(search = "") {
  if (!isDbReady()) {
    return memoryStore.getAllProducts(search);
  }

  const searchValue = `%${search}%`;
  const [rows] = await db.query(
    `
      SELECT p.id, p.proname AS name, p.amount AS quantity, p.product_type_id, pt.name AS product_type_name
      FROM product p
      INNER JOIN product_type pt ON pt.id = p.product_type_id
      WHERE p.proname LIKE ? OR pt.name LIKE ?
      ORDER BY p.id DESC
    `,
    [searchValue, searchValue]
  );
  return rows;
}

async function getProductById(id) {
  if (!isDbReady()) {
    return memoryStore.getProductById(id);
  }

  const [rows] = await db.query(
    `
      SELECT id, proname AS name, amount AS quantity, product_type_id
      FROM product
      WHERE id = ?
    `,
    [id]
  );
  return rows[0];
}

async function createProduct({ name, quantity, productTypeId }) {
  if (!isDbReady()) {
    return memoryStore.createProduct({ name, quantity, productTypeId });
  }

  const [result] = await db.query(
    `
      INSERT INTO product (proname, amount, product_type_id)
      VALUES (?, ?, ?)
    `,
    [name, quantity, productTypeId]
  );
  return result.insertId;
}

async function updateProduct(id, { name, quantity, productTypeId }) {
  if (!isDbReady()) {
    memoryStore.updateProduct(id, { name, quantity, productTypeId });
    return;
  }

  await db.query(
    `
      UPDATE product
      SET proname = ?, amount = ?, product_type_id = ?
      WHERE id = ?
    `,
    [name, quantity, productTypeId, id]
  );
}

async function deleteProduct(id) {
  if (!isDbReady()) {
    memoryStore.deleteProduct(id);
    return;
  }

  await db.query("DELETE FROM product WHERE id = ?", [id]);
}

async function getAllProductTypes() {
  if (!isDbReady()) {
    return memoryStore.getAllProductTypes();
  }

  const [rows] = await db.query(
    `
      SELECT id, name
      FROM product_type
      ORDER BY name ASC
    `
  );
  return rows;
}

async function getAllProductTypesBySearch(search = "") {
  if (!isDbReady()) {
    return memoryStore.getAllProductTypesBySearch(search);
  }

  const searchValue = `%${search}%`;
  const [rows] = await db.query(
    `
      SELECT id, name
      FROM product_type
      WHERE name LIKE ?
      ORDER BY name ASC
    `,
    [searchValue]
  );
  return rows;
}

async function getProductTypeById(id) {
  if (!isDbReady()) {
    return memoryStore.getProductTypeById(id);
  }

  const [rows] = await db.query(
    `
      SELECT id, name
      FROM product_type
      WHERE id = ?
    `,
    [id]
  );
  return rows[0];
}

async function createProductType({ name }) {
  if (!isDbReady()) {
    return memoryStore.createProductType({ name });
  }

  const [result] = await db.query(
    `
      INSERT INTO product_type (name)
      VALUES (?)
    `,
    [name]
  );
  return result.insertId;
}

async function updateProductType(id, { name }) {
  if (!isDbReady()) {
    memoryStore.updateProductType(id, { name });
    return;
  }

  await db.query(
    `
      UPDATE product_type
      SET name = ?
      WHERE id = ?
    `,
    [name, id]
  );
}

async function deleteProductType(id) {
  if (!isDbReady()) {
    memoryStore.deleteProductType(id);
    return;
  }

  await db.query("DELETE FROM product_type WHERE id = ?", [id]);
}

async function countProducts() {
  const [rows] = await db.query("SELECT COUNT(*) AS total FROM product");
  return Number(rows[0]?.total || 0);
}

async function countProductTypes() {
  const [rows] = await db.query("SELECT COUNT(*) AS total FROM product_type");
  return Number(rows[0]?.total || 0);
}

module.exports = {
  getAllProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  getAllProductTypes,
  getAllProductTypesBySearch,
  getProductTypeById,
  createProductType,
  updateProductType,
  deleteProductType,
  countProducts,
  countProductTypes,
};
