const reg_controller = require("../controllers/regController");
const login_controller = require("../controllers/loginController");

var express = require("express");
var router = express.Router();

/* GET register page. */
router.get("/register", reg_controller.user_create_get);

// POST request for register.
router.post("/register", reg_controller.register_post);

/* GET login page. */
router.get("/login", login_controller.login_get);

/* POST login page. */
router.post("/login", login_controller.login_post);

router.get("/logout", (req, res) => {
  res.clearCookie("token");
  res.redirect("/login");
});
module.exports = router;
