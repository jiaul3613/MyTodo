import { useState } from 'react';
import app from '../backend/FirebaseConfig';
import { getDatabase, ref, push } from 'firebase/database';

const Write = () => {
  const [inputValue1, setInputValue1] = useState(''); 
  const [inputValue2, setInputValue2] = useState(''); 

  const saveData = () => {
    const db = getDatabase(app);
    
    // Combine push and set into one call
    push(ref(db, 'user'), {
      user: inputValue1,
      password: inputValue2
    })
    .then(() => {
      console.log('Data saved successfully!');
      // Clear inputs
      setInputValue1('');
      setInputValue2('');
    })
    .catch((error) => {
      console.log('Error saving data: ' + error.message); 
    });
  }; // <-- Added missing closing curly brace for the saveData function

  return (
    <div className="flex flex-col items-center justify-center mt-20">
      <input className="border border-gray-300 rounded-md p-2 mb-4 w-64"
        type="text" 
        placeholder="User Name" 
        value={inputValue1} 
        onChange={(e) => setInputValue1(e.target.value)} 
      />
      <input className="border border-gray-300 rounded-md p-2 mb-4 w-64"
        type="password" 
        placeholder="Password" 
        value={inputValue2} 
        onChange={(e) => setInputValue2(e.target.value)} 
      />
      <button className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded" onClick={saveData}>
        Submit
      </button>
    </div>
  );
}; // <-- Added missing closing semicolon

export default Write;