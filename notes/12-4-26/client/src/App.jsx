import { useState, useRef } from 'react'
import './App.css'

function App() {

  const [count, setCount] = useState(0)
  const mealInputRef = useRef(null)

  async function foodButton(e) {
    const mealValue = mealInputRef.current.value;
    console.log(mealValue);
    let response = await fetch(`/foods?meal=${mealValue}`);
    let f = await response.json();
    console.log(f);
  };

  return (
    <>
      <input 
        type="text" 
        placeholder="type meal..." 
        ref={mealInputRef}
      />
      <button onClick={foodButton}>Foods</button>
    </>
  )
}

export default App
