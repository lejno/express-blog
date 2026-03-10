const User = require("../models/user");
const { body, validationResult } = require("express-validator");

// Display user create form on GET.
exports.user_create_get = (req, res) => {
  res.render("reg_form", { title: "Create user" });
};

// Handle Author create on POST.
exports.register_post = [
  // Validate and sanitize fields.
  body("name")
    .trim()
    .isLength({ min: 1 })
    .escape()
    .withMessage("name must be specified.")
    .isAlphanumeric()
    .withMessage("First name has non-alphanumeric characters."),
  body("password")
    .trim()
    .isLength({ min: 1 })
    .escape()
    .withMessage("Password must be specified.")
    .isAlphanumeric()
    .withMessage("Password has non-alphanumeric characters."),
  body("email")
    .trim()
    .isLength({ min: 1 })
    .withMessage("E-mail must be specified.")
    .isEmail()
    .withMessage("Enter a valid e-mail address."),

  // Process request after validation and sanitization.
  async (req, res) => {
    // Extract the validation errors from a request.
    const errors = validationResult(req);

    // Create Author object with escaped and trimmed data
    const user = new User({
      name: req.body.name,
      email: req.body.email,
      password: req.body.password,
    });

    if (!errors.isEmpty()) {
      // There are errors. Render form again with sanitized values/errors messages.
      res.render("reg_form", {
        title: "Register",
        user,
        errors: errors.array(),
      });
      return;
    }

    const [existingByEmail, existingByName] = await Promise.all([
      User.findOne({ email: req.body.email }).exec(),
      User.findOne({ name: req.body.name }).exec(),
    ]);

    const duplicateErrors = [];
    if (existingByEmail) {
      duplicateErrors.push({ msg: "E-mail already exists." });
    }
    if (existingByName) {
      duplicateErrors.push({ msg: "Name already exists." });
    }

    if (duplicateErrors.length > 0) {
      res.render("reg_form", {
        title: "Register",
        user,
        errors: duplicateErrors,
      });
      return;
    }

    try {
      await user.save();
      res.redirect(user.url);
    } catch (error) {
      if (error?.code === 11000) {
        const duplicateKey = Object.keys(error.keyPattern || {})[0];
        const msg =
          duplicateKey === "email"
            ? "E-mail already exists."
            : duplicateKey === "name"
              ? "Name already exists."
              : "User already exists.";

        res.render("reg_form", {
          title: "Register",
          user,
          errors: [{ msg }],
        });
        return;
      }

      throw error;
    }
  },
];
