import { useState, useRef } from 'react'

function FoodItem({food, removeFood}) {

  function removeClicked() {

    removeFood(food.name);

  }

  return (
    <li>{(food.name)} <button onClick={removeClicked}>remove</button> </li>
  );

}

export default FoodItem