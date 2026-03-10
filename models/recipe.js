const mongoose = require("mongoose");

const Schema = mongoose.Schema;

const RecipeSchema = new Schema({
  creator: { type: Schema.Types.ObjectId, ref: "User", required: true },
  name: { type: String, required: true, maxLength: 100 },
  img: { type: String, required: true, maxLength: 100 },
  ingredients: { type: String, required: true, maxLength: 100 },
  preparation: { type: String, required: true, maxLength: 100 },
});

RecipeSchema.virtual("url").get(function () {
  return `/recipes/${this._id}`;
});

RecipeSchema.index({ name: "text" });

module.exports = mongoose.model("Recipe", RecipeSchema);
