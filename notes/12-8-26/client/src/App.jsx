import { useState, useRef } from 'react'
import { useEffect } from 'react';
import FoodItem from "./FoodItem.jsx";
import './App.css'

function App() {

  const [count, setCount] = useState(0)
  const [foods, setFoods] = useState([])
  const mealInputRef = useRef(null)

  useEffect(() => {
    
  }, []);

  async function foodButton(e) {
    const mealValue = mealInputRef.current.value;
    // console.log(mealValue);
    let response = await fetch(`/foods?meal=${mealValue}`);
    let f = await response.json();
    setFoods(f)
  };

  function removeFoodByName(name) {
    let remainingFoods = [];
    for (let food of foods) {
      if (food.name !== name) {
        remainingFoods.push(food);
      }
    }
    setFoods(remainingFoods)
  };

  return (
    <>
      <input 
        type="text" 
        placeholder="type meal..." 
        ref={mealInputRef}
      />
      <button onClick={foodButton}>Foods</button>
      <ul>
        {
          foods.map((food) => (
            <FoodItem food={food} removeFood={removeFoodByName}></FoodItem>
          ))
        }
      </ul>
    </>
  )
}

export default App
