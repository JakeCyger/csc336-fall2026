import express from "express";

const app = express();

app.use(express.static("public"));

let count = 0;

let foods = [
    {name: "burrito", meal: "lunch"},
    {name: "french toast", meal: "breakfast"},
    {name: "eggs", meal: "breakfast"},
    {name: "tacos", meal: "dinner"},
    {name: "tikka masala", meal: "lunch"},
    {name: "chicken sandwhich", meal: "lunch"},
    {name: "salad", meal: "lunch"},
    {name: "waffles", meal: "breakfast"},
    {name: "bbq", meal: "dinner"},
    {name: "lasagna", meal: "dinner"},
];

app.get("/count", (req, res) => {
    console.log("hello");
    count++;
    res.json(count);
});

app.get("/foods", (req, res) => {
    let mealQuery = req.query.meal;
    console.log(mealQuery);
    let returnFood = [];
    foods.forEach((food) => {
        if (food.meal == mealQuery) {
            returnFood.push(food);
        };
    });
    res.json(returnFood);
});

app.listen(3000);