const mongoose = require("mongoose");

const Schema = mongoose.Schema;

const CommentSchema = new Schema(
  {
    recipe: { type: Schema.Types.ObjectId, ref: "Recipe", required: true },
    author: { type: Schema.Types.ObjectId, ref: "User", required: true },
    text: { type: String, required: true, maxLength: 500 },
  },
  { timestamps: true },
);

// CommentSchema.virtual("url").get(function () {
//   return `/recipes/${this._id}`;
// });

module.exports = mongoose.model("Comment", CommentSchema);
