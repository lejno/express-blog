const userArgs = process.argv.slice(2);

const mongoose = require("mongoose");
mongoose.set("strictQuery", false);

const mongoDB = userArgs[0];

main().catch((err) => console.log(err));

async function main() {
  console.log("Debug: About to connect");
  await mongoose.connect(mongoDB);
  console.log("Debug: Should be connected?");

  // Create an array to store created recipes
  const recipes = [];
  recipes.push(
    await recipeCreate(
      "Gulas",
      "/images/Gulas.jpeg",
      "ingredients text",
      "preparation text",
    ),
  );
  recipes.push(
    await recipeCreate(
      "Pasta",
      "/images/Pasta.jpg",
      "ingredients text",
      "preparation text",
    ),
  );
  recipes.push(
    await recipeCreate(
      "Salad",
      "/images/Salad.jpg",
      "ingredients text",
      "preparation text",
    ),
  );

  console.log("Debug: Closing mongoose");
  mongoose.connection.close();
}

const Recipe = require("./models/recipe");

async function recipeCreate(name, img, ingredients, preparation) {
  const recipedetail = {
    name,
    img,
    ingredients,
    preparation,
  };

  const recipe = new Recipe(recipedetail);
  await recipe.save();
  console.log(`Added recipe: ${name}`);
  return recipe;
}
