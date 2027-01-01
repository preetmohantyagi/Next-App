
const MockProvider = require("../providers/MockProvider");
const productCache = require("./productCache");

const searchProducts = async ({ query, category, brand }) => {
  const products = await MockProvider.searchProducts({
    query,
    category,
    brand,
  });

  // Store verified provider results in cache
  products.forEach((product) => {
    productCache.setProduct(product);
  });

  return products;
};

const getProductById = (productId) => {
  return productCache.getProduct(productId);
};

const getRequestedCategories = (query) =>
  MockProvider.getRequestedCategories(query);

module.exports = {
  searchProducts,
  getProductById,
  getRequestedCategories,
};
