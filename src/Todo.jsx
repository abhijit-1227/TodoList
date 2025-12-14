import React, { useState } from "react"; // 1. Must import React and named exports first
import { v4 as uuidv4 } from 'uuid';      // 2. Named import for uuid

export default function Todolist() {
  const [todos, setTodos] = useState([{ task: "Learn React", id: uuidv4() }]);
  const [newTodo, setNewTodo] = useState("");

  const addTodo = () => {
    if (newTodo.trim() === "") return; // Prevent adding empty tasks
    const newTodoTask = { id: uuidv4(), task: newTodo };
    
    // Use the functional update form for safety (accesses the latest state)
    setTodos((prevTodos) => [...prevTodos, newTodoTask]); 
    setNewTodo(""); // Clear the input field after adding
  };

  const updateTodoValue = (event) => {
    // console.log("Updating new todo value:", event.target.value); // Remove console.log for clean code
    setNewTodo(event.target.value);
  };

  // Using useCallback or defining the function inside the component 
  // with the required dependency is fine for simple components.
  const deleteTodo = (id) => {
    setTodos((prevTodos) => prevTodos.filter((todo) => todo.id !== id));
  };


  let upperCaseAll=()=>{
   setTodos(  todos.map((todo)=>{
    return {

        ...todo,
        task: todo.task.toUpperCase()
    }
        
    })
);
  }

  return (
    <div>
      {/* Input Section */}
      <input
        type="text"
        placeholder="Add todo"
        value={newTodo}
        onChange={updateTodoValue}
      />
      <button onClick={addTodo}>Add Task</button>
      
      <hr /> {/* Use <hr /> instead of <br /> tags */}

      {/* Todo List Section */}
      <h3>Task Todo:</h3>
      <ul>
        {todos.map((todo) => (
          <li key={todo.id}>
            <span>{todo.task}</span>
            <button onClick={() => deleteTodo(todo.id)}>Delete</button>
          </li>
        ))}
      </ul>
      <button onClick={upperCaseAll}>Uppercase All</button>
    </div>
  );
}