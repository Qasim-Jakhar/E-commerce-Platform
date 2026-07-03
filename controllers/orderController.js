import Order from '../models/orderModel.js';
import Product from '../models/productModel.js';

export const addOrderItems = async (req, res, next) => {
  const { orderItems, shippingAddress, paymentMethod, itemsPrice, taxPrice, shippingPrice, totalPrice } = req.body;
  if (!orderItems || orderItems.length === 0) { res.status(400); return next(new Error('No items in cart.')); }
  try {
    for (const item of orderItems) {
      const updatedProduct = await Product.findOneAndUpdate(
        { _id: item.product, countInStock: { $gte: item.qty } },
        { $inc: { countInStock: -item.qty } },
        { new: true }
      );
      if (!updatedProduct) { res.status(400); return next(new Error('Inventory stock validation failure.')); }
    }
    const order = await new Order({ orderItems, user: req.user._id, shippingAddress, paymentMethod, itemsPrice, taxPrice, shippingPrice, totalPrice }).save();
    res.status(201).json(order);
  } catch (error) { next(error); }
};

export const getOrderById = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id).populate('user', 'name email');
    if (!order || (order.user._id.toString() !== req.user._id.toString() && !req.user.isAdmin)) {
      res.status(404); return next(new Error('Order missing or unauthorized.'));
    }
    res.json(order);
  } catch (error) { next(error); }
};