const recipe_controller = require("../controllers/recipeController");
const auth = require("../Auth/middleware");

var express = require("express");
var router = express.Router();

// GET request for list of all Recipe items.
router.get("/recipes", recipe_controller.recipe_list);

// Search routes must come before /recipes/:id.
router.get("/recipes/autocomplete", recipe_controller.recipe_autocomplete);
router.get("/recipes/search", recipe_controller.recipe_search);

// GET request for one Recipe.

router.get("/recipes/create", auth, recipe_controller.recipe_create_get);

router.post("/recipes/create", auth, recipe_controller.recipe_create_post);

router.get("/recipes/:id", recipe_controller.recipe_detail);

router.get("/recipes/:id/update", auth, recipe_controller.recipe_update_get);

router.post("/recipes/:id/update", auth, recipe_controller.recipe_update_post);

//delete

router.get("/recipes/:id/delete", auth, recipe_controller.recipe_delete_get);

router.post("/recipes/:id/delete", auth, recipe_controller.recipe_delete_post);

// Comment route
router.post(
  "/recipes/:id/comment",
  auth,
  recipe_controller.recipe_add_comment_post,
);

module.exports = router;
