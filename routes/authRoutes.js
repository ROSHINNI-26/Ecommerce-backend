const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const Customer = require("../models/customer");
const Product = require("../models/product");
const auth = require("../middleware/authMiddleware");
const admin = require("../middleware/adminMiddleware");
const product = require("../models/product");

const router = express.Router();

router.post("/signup", async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    const existingUser = await Customer.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "User already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = new Customer({
      name,
      email,
      password: hashedPassword,
      role 
    });

    await user.save();

    res.status(201).json({ message: "Signup successful" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});
router.post("/product", async (req, res) => {
  try {
    const {product_id, product_name, brand, cost} = req.body;
    
    const product = new Product({  
      product_name,
      product_id,
      brand,
      cost
    }); 
    await product.save();

    res.status(201).json({ message: "Product added to cart successfully" });
  } catch(error) {
    res.status(500).json({ message: error.message });
  }
});

router.delete("/product/:id", auth, async (req, res) => {
  try {
    if (req.user.role !== "customer") {
      return res.status(403).json({ message: "Only customers can delete products" });
    }

    const deletedProduct = await Product.findByIdAndDelete(req.params.id);

    if (!deletedProduct) {
      return res.status(404).json({
        message: "Product not found"
      });
    }

    res.status(200).json({
      message: "Product deleted successfully",
      data: deletedProduct
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});



router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await Customer.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );

    res.json({
      message: "Login successful",
      token,
      role: user.role
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post("/cart", async (req, res) => {
  try {
    const { product_id, brand } = req.body;

    const product = await Product.findOne({ product_id });
    if (!product) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    const isMatch = await bcrypt.compare(product_id, product.product_id);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );

    res.json({
      message: "Login successful",
      token,
      role: product.role
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});


router.get("/admin", auth, admin, async (req, res) => {
  try {
    const users = await Customer.find().select("-password");
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});


router.get("/:id", auth, async (req, res) => {                       //if i enter admin id i can see everyone details,but customer they can only see their detail
  try {
    if (
      req.customer.role !== "admin" &&
      req.customer.id !== req.params.id
    ) {
      return res.status(403).json({ message: "Access denied" });
    }

    const user = await Customer
      .findById(req.params.id)
      .select("-password");

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});


/**
 * @swagger
 * tags:
 *   - name: Auth
 *     description: Authentication & User management
 *   - name: Product
 *     description: Product and Cart operations
 *   - name: Admin
 *     description: Admin-only routes
 */

/**
 * @swagger
 * components:
 *   securitySchemes:
 *     bearerAuth:
 *       type: http
 *       scheme: bearer
 *       bearerFormat: JWT
 *   schemas:
 *     User:
 *       type: object
 *       properties:
 *         name:
 *           type: string
 *         email:
 *           type: string
 *         role:
 *           type: string
 *     Product:
 *       type: object
 *       properties:
 *         product_id:
 *           type: string
 *         product_name:
 *           type: string
 *         brand:
 *           type: string
 *         cost:
 *           type: number
 */

/**
 * @swagger
 * /api/auth/signup:
 *   post:
 *     summary: Signup new user
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name, email, password, role]
 *             properties:
 *               name:
 *                 type: string
 *               email:
 *                 type: string
 *               password:
 *                 type: string
 *               role:
 *                 type: string
 *     responses:
 *       201:
 *         description: Signup successful
 *       400:
 *         description: User already exists
 */

/**
 * @swagger
 * /api/auth/login:
 *   post:
 *     summary: Login user and get JWT token
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, password]
 *             properties:
 *               email:
 *                 type: string
 *               password:
 *                 type: string
 *     responses:
 *       200:
 *         description: Login successful
 */

/**
 * @swagger
 * /api/auth/product:
 *   post:
 *     summary: Add product (open route)
 *     tags: [Product]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Product'
 *     responses:
 *       201:
 *         description: Product added successfully
 */

/**
 * @swagger
 * /api/auth/product/{id}:
 *   delete:
 *     summary: Delete product (customer only)
 *     tags: [Product]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Product deleted successfully
 *       403:
 *         description: Access denied
 *       404:
 *         description: Product not found
 */

/**
 * @swagger
 * /api/auth:
 *   post:
 *     summary: Add product (customer only)
 *     tags: [Product]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [product_id, brand]
 *             properties:
 *               product_id:
 *                 type: string
 *               brand:
 *                 type: string
 *     responses:
 *       201:
 *         description: Product added successfully
 *       403:
 *         description: Only customers allowed
 */

/**
 * @swagger
 * /api/auth/admin:
 *   get:
 *     summary: Get all users (admin only)
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of users
 *       403:
 *         description: Admin access required
 */

/**
 * @swagger
 * /api/auth/{id}:
 *   get:
 *     summary: Get user details (admin or self)
 *     tags: [Auth]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: User details
 *       403:
 *         description: Access denied
 *       404:
 *         description: User not found
 */

module.exports = router;
