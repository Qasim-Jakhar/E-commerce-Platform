import Product from '../models/productModel.js';

export const getProducts = async (req, res, next) => {
  try { res.json(await Product.find({})); } catch (error) { next(error); }
};

export const createProduct = async (req, res, next) => {
  try { res.status(201).json(await new Product(req.body).save()); } catch (error) { next(error); }
};