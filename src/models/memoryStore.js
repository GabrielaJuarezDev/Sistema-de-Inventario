let nextProductId = 1;
let nextProductTypeId = 5;

const productTypes = [
  { id: 1, name: "Electrónica" },
  { id: 2, name: "Ropa" },
  { id: 3, name: "Hogar" },
  { id: 4, name: "Alimentos" },
];

const products = [];

function getAllProducts(search = "") {
  const term = String(search || "").toLowerCase();
  return products
    .filter((product) => {
      if (!term) return true;
      return (
        product.name.toLowerCase().includes(term) ||
        product.product_type_name.toLowerCase().includes(term)
      );
    })
    .sort((a, b) => b.id - a.id);
}

function getProductById(id) {
  return products.find((product) => product.id === Number(id));
}

function createProduct({ name, quantity, productTypeId }) {
  const type = productTypes.find((item) => item.id === Number(productTypeId));
  const newProduct = {
    id: nextProductId++,
    name,
    quantity: Number(quantity),
    product_type_id: Number(productTypeId),
    product_type_name: type ? type.name : "Sin tipo",
  };
  products.push(newProduct);
  return newProduct.id;
}

function updateProduct(id, { name, quantity, productTypeId }) {
  const index = products.findIndex((product) => product.id === Number(id));
  if (index === -1) return;
  const type = productTypes.find((item) => item.id === Number(productTypeId));
  products[index] = {
    ...products[index],
    name,
    quantity: Number(quantity),
    product_type_id: Number(productTypeId),
    product_type_name: type ? type.name : "Sin tipo",
  };
}

function deleteProduct(id) {
  const index = products.findIndex((product) => product.id === Number(id));
  if (index >= 0) products.splice(index, 1);
}

function getAllProductTypes() {
  return productTypes.slice().sort((a, b) => a.name.localeCompare(b.name));
}

function getAllProductTypesBySearch(search = "") {
  const term = String(search || "").toLowerCase();
  return getAllProductTypes().filter((type) => {
    if (!term) return true;
    return type.name.toLowerCase().includes(term);
  });
}

function getProductTypeById(id) {
  return productTypes.find((type) => type.id === Number(id));
}

function createProductType({ name }) {
  const normalized = String(name || "").trim();
  const exists = productTypes.some(
    (type) => type.name.toLowerCase() === normalized.toLowerCase()
  );
  if (exists) {
    const error = new Error("Duplicate product type name");
    error.code = "DUPLICATE_TYPE";
    throw error;
  }

  const newType = { id: nextProductTypeId++, name: normalized };
  productTypes.push(newType);

  // Keep product_type_name in sync for in-memory products.
  products.forEach((product) => {
    if (product.product_type_id === newType.id) {
      product.product_type_name = newType.name;
    }
  });

  return newType.id;
}

function updateProductType(id, { name }) {
  const typeId = Number(id);
  const normalized = String(name || "").trim();
  const index = productTypes.findIndex((type) => type.id === typeId);
  if (index === -1) return;

  const exists = productTypes.some(
    (type) =>
      type.id !== typeId && type.name.toLowerCase() === normalized.toLowerCase()
  );
  if (exists) {
    const error = new Error("Duplicate product type name");
    error.code = "DUPLICATE_TYPE";
    throw error;
  }

  productTypes[index] = { ...productTypes[index], name: normalized };
  const updatedName = productTypes[index].name;

  // Keep product_type_name in sync for in-memory products.
  products.forEach((product) => {
    if (product.product_type_id === typeId) {
      product.product_type_name = updatedName;
    }
  });
}

function deleteProductType(id) {
  const typeId = Number(id);
  const inUse = products.some((product) => product.product_type_id === typeId);
  if (inUse) {
    const error = new Error("Product type in use");
    error.code = "TYPE_IN_USE";
    throw error;
  }

  const index = productTypes.findIndex((type) => type.id === typeId);
  if (index >= 0) productTypes.splice(index, 1);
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
};
