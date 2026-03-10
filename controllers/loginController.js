const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");

const User = require("../models/user");

const { body, validationResult } = require("express-validator");

exports.login_get = (req, res) => {
  res.render("login", { title: "Log In" });
};

exports.login_post = [
  // Validate and sanitize fields.
  body("email")
    .trim()
    .isLength({ min: 1 })
    .withMessage("E-mail must be specified.")
    .isEmail()
    .withMessage("Enter a valid e-mail address."),
  body("password")
    .trim()
    .isLength({ min: 1 })
    .withMessage("Password must be specified."),

  // Process request after validation and sanitization.
  async (req, res) => {
    // Extract the validation errors from a request.
    const errors = validationResult(req);

    // Create Author object with escaped and trimmed data
    const { email, password } = req.body;

    if (!errors.isEmpty()) {
      // There are errors. Render form again with sanitized values/errors messages.
      res.render("login", {
        title: "Login",

        errors: errors.array(),
      });
      return;
    }

    try {
      const user = await User.findOne({ email });
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch)
        return res.status(401).json({ error: "Invalid credentials" });

      if (!process.env.JWT_SECRET) {
        return res
          .status(500)
          .json({ error: "JWT secret is not configured on server" });
      }

      const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, {
        expiresIn: "1h",
      });
      res.cookie("token", token, { httpOnly: true, sameSite: "lax" });
      res.redirect("/users/" + user._id);
    } catch (error) {
      res.render("login", {
        title: "Login",
        errors: [{ msg: "..." }],
        user: { email },
      });
    }
  },
];
