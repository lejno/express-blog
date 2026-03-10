const Recipe = require("../models/recipe");
const Comment = require("../models/comment");
const { body, validationResult } = require("express-validator");

const ATLAS_SEARCH_INDEX =
  process.env.ATLAS_SEARCH_INDEX || "recipe_autocomplete";

function escapeRegex(input) {
  return input.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

exports.recipe_list = async (req, res, next) => {
  const allRecipes = await Recipe.find().sort({ name: 1 }).exec();
  res.render("recipe_list", {
    title: "recipe List",
    recipe_list: allRecipes,
  });
};

exports.recipe_detail = async (req, res, next) => {
  const recipe = await Recipe.findById(req.params.id)
    .populate("creator")
    .exec();

  if (recipe === null) {
    // No results.
    const err = new Error("Recipe not found");
    err.status = 404;
    return next(err);
  }

  const comments = await Comment.find({ recipe: req.params.id })
    .populate("author", "name")
    .sort({ createdAt: -1 })
    .exec();

  const canManage =
    !!res.locals.currentUserId &&
    recipe.creator &&
    recipe.creator.toString() === res.locals.currentUserId;

  res.render("recipe_detail", {
    title: "Recipe Detail",
    recipe,
    canManage,
    comments,
  });
};

exports.recipe_create_get = (req, res, next) => {
  res.render("recipe_post", { title: "Create Recipe" });
};

exports.recipe_create_post = [
  // Validate and sanitize fields.
  body("name")
    .trim()
    .isLength({ min: 1 })
    .withMessage("Recipe name must be specified.")
    .isLength({ max: 100 })
    .withMessage("Recipe name must be 100 characters or fewer.")
    .escape(),
  body("img")
    .trim()
    .isLength({ min: 1 })
    .withMessage("Image URL must be specified.")
    .isLength({ max: 100 })
    .withMessage("Image URL must be 100 characters or fewer.")
    .matches(/^\/images\/[a-zA-Z0-9._-]+$/),
  body("ingredients")
    .trim()
    .isLength({ min: 1 })
    .withMessage("Ingredients must be specified.")
    .isLength({ max: 100 })
    .withMessage("Ingredients must be 100 characters or fewer.")
    .escape(),
  body("preparation")
    .trim()
    .isLength({ min: 1 })
    .withMessage("Preparation must be specified.")
    .isLength({ max: 100 })
    .withMessage("Preparation must be 100 characters or fewer.")
    .escape(),

  // Process request after validation and sanitization.
  async (req, res, next) => {
    // Extract the validation errors from a request.
    const errors = validationResult(req);

    // Create Recipe object with escaped and trimmed data
    const recipe = new Recipe({
      creator: req.user.userId,
      name: req.body.name,
      img: req.body.img,
      ingredients: req.body.ingredients,
      preparation: req.body.preparation,
    });

    if (!errors.isEmpty()) {
      // There are errors. Render form again with sanitized values/errors messages.
      res.render("recipe_post", {
        title: "Create Recipe",
        recipe,
        errors: errors.array(),
      });
      return;
    }

    // Data from form is valid.
    // Save and redirect to new recipe record.
    await recipe.save();
    res.redirect(recipe.url);
  },
];

exports.recipe_update_get = async (req, res) => {
  const recipe = await Recipe.findById(req.params.id).exec();

  if (recipe === null) {
    res.redirect("/recipes");
    return;
  }

  if (recipe.creator.toString() !== req.user.userId) {
    res.status(403).send("Forbidden: You can only edit your own recipes.");
    return;
  }

  res.render("recipe_post", {
    title: "Update Recipe",
    recipe,
  });
};

exports.recipe_update_post = [
  body("name")
    .trim()
    .isLength({ min: 1 })
    .withMessage("Recipe name must be specified.")
    .isLength({ max: 100 })
    .withMessage("Recipe name must be 100 characters or fewer.")
    .escape(),
  body("img")
    .trim()
    .isLength({ min: 1 })
    .withMessage("Image URL must be specified.")
    .isLength({ max: 100 })
    .withMessage("Image URL must be 100 characters or fewer.")
    .matches(/^\/images\/[a-zA-Z0-9._-]+$/),
  body("ingredients")
    .trim()
    .isLength({ min: 1 })
    .withMessage("Ingredients must be specified.")
    .isLength({ max: 100 })
    .withMessage("Ingredients must be 100 characters or fewer.")
    .escape(),
  body("preparation")
    .trim()
    .isLength({ min: 1 })
    .withMessage("Preparation must be specified.")
    .isLength({ max: 100 })
    .withMessage("Preparation must be 100 characters or fewer.")
    .escape(),

  async (req, res) => {
    const errors = validationResult(req);
    const recipe = await Recipe.findById(req.params.id).exec();

    if (recipe === null) {
      res.redirect("/recipes");
      return;
    }

    if (recipe.creator.toString() !== req.user.userId) {
      res.status(403).send("Forbidden: You can only edit your own recipes.");
      return;
    }

    if (!errors.isEmpty()) {
      res.render("recipe_post", {
        title: "Update Recipe",
        recipe: {
          _id: recipe._id,
          name: req.body.name,
          img: req.body.img,
          ingredients: req.body.ingredients,
          preparation: req.body.preparation,
        },
        errors: errors.array(),
      });
      return;
    }

    recipe.name = req.body.name;
    recipe.img = req.body.img;
    recipe.ingredients = req.body.ingredients;
    recipe.preparation = req.body.preparation;
    await recipe.save();

    res.redirect(recipe.url);
  },
];

// Handle post delete on GET.

exports.recipe_delete_get = async (req, res) => {
  const recipe = await Recipe.findById(req.params.id).exec();

  if (recipe === null) {
    res.redirect("/recipes");
    return;
  }

  if (recipe.creator.toString() !== req.user.userId) {
    res.status(403).send("Forbidden: You can only delete your own recipes.");
    return;
  }

  res.render("recipe_delete", {
    title: "delete",
    recipe,
  });
};

exports.recipe_delete_post = async (req, res) => {
  const recipe = await Recipe.findById(req.params.id).exec();

  if (recipe === null) {
    res.redirect("/recipes");
    return;
  }

  if (recipe.creator.toString() !== req.user.userId) {
    res.status(403).send("Forbidden: You can only delete your own recipes.");
    return;
  }

  await Recipe.findByIdAndDelete(req.params.id);
  res.redirect("/recipes");
};

// post comment
exports.recipe_add_comment_post = [
  // Validate and sanitize
  body("text")
    .trim()
    .isLength({ min: 1 })
    .withMessage("Comment text is required.")
    .isLength({ max: 500 })
    .withMessage("Comment must be 500 characters or fewer.")
    .escape(),

  async (req, res) => {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
      // Handle validation errors
      return res.status(400).json({ errors: errors.array() });
    }

    const recipe = await Recipe.findById(req.params.id).exec();

    if (!recipe) {
      return res.status(404).send("Recipe not found");
    }

    // Create new comment
    const comment = new Comment({
      recipe: req.params.id,
      author: req.user.userId,
      text: req.body.text,
    });

    await comment.save();
    res.redirect(`/recipes/${req.params.id}`);
  },
];

exports.recipe_autocomplete = async (req, res, next) => {
  try {
    const q = (req.query.q || "").trim();
    if (q.length < 2) return res.json([]);

    let matches = [];

    try {
      matches = await Recipe.aggregate([
        {
          $search: {
            index: ATLAS_SEARCH_INDEX,
            autocomplete: {
              query: q,
              path: "name",
              tokenOrder: "sequential",
              fuzzy: { maxEdits: 1, prefixLength: 1 },
            },
          },
        },
        { $limit: 6 },
        {
          $project: {
            _id: 1,
            name: 1,
            url: { $concat: ["/recipes/", { $toString: "$_id" }] },
          },
        },
      ]);
    } catch {
      matches = [];
    }

    // Fallback when Atlas Search index is missing/misconfigured.
    if (!matches.length) {
      const regex = new RegExp(escapeRegex(q), "i");
      const fallback = await Recipe.find({ name: regex })
        .sort({ name: 1 })
        .limit(6)
        .select("name")
        .exec();

      matches = fallback.map((recipe) => ({
        _id: recipe._id,
        name: recipe.name,
        url: `/recipes/${recipe._id}`,
      }));
    }

    res.json(matches);
  } catch (err) {
    next(err);
  }
};

exports.recipe_search = async (req, res, next) => {
  try {
    const q = (req.query.q || "").trim();
    if (!q) return res.redirect("/recipes");

    let recipe_list = [];

    try {
      recipe_list = await Recipe.aggregate([
        {
          $search: {
            index: ATLAS_SEARCH_INDEX,
            autocomplete: {
              query: q,
              path: "name",
              tokenOrder: "sequential",
              fuzzy: { maxEdits: 1, prefixLength: 1 },
            },
          },
        },
        { $limit: 30 },
        {
          $project: {
            _id: 1,
            name: 1,
            url: { $concat: ["/recipes/", { $toString: "$_id" }] },
          },
        },
      ]);
    } catch {
      recipe_list = [];
    }

    if (!recipe_list.length) {
      const regex = new RegExp(escapeRegex(q), "i");
      const fallback = await Recipe.find({ name: regex })
        .sort({ name: 1 })
        .limit(30)
        .exec();

      recipe_list = fallback;
    }

    res.render("recipe_list", {
      title: `Search results for "${q}"`,
      recipe_list,
      searchQuery: q,
    });
  } catch (err) {
    next(err);
  }
};
