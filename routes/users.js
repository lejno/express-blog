const user_controller = require("../controllers/userController");
const auth = require("../Auth/middleware");

var express = require("express");
var router = express.Router();

/* GET users listing. */
// router.get("/users", function (req, res, next) {
//   res.send("respond with a resource");
// });

// My profile
router.get("/me", auth, user_controller.my_profile);

// JWT auth and GET
router.get("/:id", auth, user_controller.user_detail);

module.exports = router;
