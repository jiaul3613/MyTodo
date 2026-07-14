import { useState, useEffect } from 'react';
import app from '../backend/FirebaseConfig';
// 1. Import correct Realtime Database methods
import { 
  getDatabase, 
  ref, 
  push, 
  onValue, 
  update, 
  remove 
} from 'firebase/database';

function TodoApp() {
  const [todos, setTodos] = useState([]);
  const [inputValue, setInputValue] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editingValue, setEditingValue] = useState('');
  
  // 2. Initialize Realtime Database
  const db = getDatabase(app);

  // 3. Keep local UI state in sync with RTDB in real-time
  useEffect(() => {
    const todosRef = ref(db, 'todos');
    
    // onValue listens to the 'todos' path in real-time
    const unsubscribe = onValue(todosRef, (snapshot) => {
      const data = snapshot.val();
      const todosList = data 
        ? Object.keys(data).map(key => ({
            id: key,
            ...data[key]
          })) 
        : [];
      setTodos(todosList);
    }, (error) => {
      console.error("Error reading database: ", error);
    });

    // Clean up subscription on unmount
    return () => unsubscribe();
  }, [db]);

  // 4. Save to Realtime Database
  const saveData = async () => {
    if (!inputValue.trim()) return;

    try {
      const todosRef = ref(db, 'todos');
      // push() generates a unique key (ID) automatically
      await push(todosRef, {
        text: inputValue.trim(),
        completed: false,
      });
      setInputValue('');
    } catch (error) {
      console.error('Error saving data: ', error);
    }
  };

  const handleDeleteTodo = async (id) => {
    try {
      const todoRef = ref(db, `todos/${id}`);
      await remove(todoRef);
    } catch (error) {
      console.error('Error deleting document: ', error);
    }
  };

  const handleToggleComplete = async (id, currentCompletedStatus) => {
    try {
      const todoRef = ref(db, `todos/${id}`);
      await update(todoRef, {
        completed: !currentCompletedStatus,
      });
    } catch (error) {
      console.error('Error toggling document: ', error);
    }
  };

  const handleStartEdit = (todo) => {
    setEditingId(todo.id);
    setEditingValue(todo.text);
  };

  const handleSaveEdit = async (id) => {
    if (!editingValue.trim()) return;

    try {
      const todoRef = ref(db, `todos/${id}`);
      await update(todoRef, {
        text: editingValue.trim(),
      });
      setEditingId(null);
      setEditingValue('');
    } catch (error) {
      console.error('Error updating text: ', error);
    }
  };

  return (
    <div style={styles.container}>
      <h1 style={styles.header}>My Tasks</h1>

      <form onSubmit={(e) => { e.preventDefault(); saveData(); }} style={styles.form}>
        <input
          type="text"
          placeholder="What needs to be done?"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          style={styles.input}
        />
        <button type="submit" style={styles.addButton}>Add</button>
      </form>

      <ul style={styles.list}>
        {todos.length === 0 ? (
          <p style={{ textAlign: 'center', color: '#9ca3af' }}>No tasks yet!</p>
        ) : (
          todos.map((todo) => (
            <li key={todo.id} style={styles.listItem}>
              <div style={styles.todoContent}>
                <input
                  type="checkbox"
                  checked={todo.completed}
                  onChange={() => handleToggleComplete(todo.id, todo.completed)} 
                  style={styles.checkbox}
                />
                
                {editingId === todo.id ? (
                  <input
                    type="text"
                    value={editingValue}
                    onChange={(e) => setEditingValue(e.target.value)}
                    style={{ ...styles.input, padding: '6px 10px' }}
                  />
                ) : (
                  <span style={styles.text(todo.completed)}>{todo.text}</span>
                )}
              </div>

              <div style={styles.buttonGroup}>
                {editingId === todo.id ? (
                  <>
                    <button onClick={() => handleSaveEdit(todo.id)} style={styles.actionButton('success')}>Save</button>
                    <button onClick={() => setEditingId(null)} style={styles.actionButton('secondary')}>Cancel</button>
                  </>
                ) : (
                  <>
                    <button onClick={() => handleStartEdit(todo)} style={styles.actionButton('secondary')} disabled={todo.completed}>Edit</button>
                    <button onClick={() => handleDeleteTodo(todo.id)} style={styles.actionButton('danger')}>Delete</button>
                  </>
                )}
              </div>
            </li>
          ))
        )}
      </ul>
    </div>
  );
}

export default TodoApp;

// --- Inline UI Styles ---
const styles = {
  container: {
    maxWidth: '500px',
    margin: '50px auto',
    padding: '30px',
    borderRadius: '16px',
    boxShadow: '0 10px 30px rgba(0, 0, 0, 0.1)',
    backgroundColor: '#ffffff',
    fontFamily: '"Segoe UI", Roboto, Helvetica, Arial, sans-serif',
  },
  header: {
    textAlign: 'center',
    color: '#1a1a1a',
    marginBottom: '30px',
    fontSize: '28px',
    fontWeight: '700',
  },
  form: {
    display: 'flex',
    gap: '10px',
    marginBottom: '25px',
  },
  input: {
    flex: 1,
    padding: '12px 16px',
    borderRadius: '8px',
    border: '2px solid #e0e0e0',
    fontSize: '16px',
    outline: 'none',
    transition: 'border-color 0.2s',
  },
  addButton: {
    padding: '12px 24px',
    borderRadius: '8px',
    border: 'none',
    backgroundColor: '#4f46e5',
    color: '#ffffff',
    fontSize: '16px',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'background-color 0.2s',
  },
  list: {
    listStyleType: 'none',
    padding: 0,
    margin: 0,
  },
  listItem: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '14px 16px',
    borderRadius: '10px',
    backgroundColor: '#f9fafb',
    marginBottom: '12px',
    border: '1px solid #f3f4f6',
  },
  todoContent: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    flex: 1,
  },
  checkbox: {
    width: '20px',
    height: '20px',
    cursor: 'pointer',
    accentColor: '#4f46e5',
  },
  text: (completed) => ({
    fontSize: '16px',
    color: completed ? '#9ca3af' : '#374151',
    textDecoration: completed ? 'line-through' : 'none',
    wordBreak: 'break-word',
  }),
  buttonGroup: {
    display: 'flex',
    gap: '8px',
  },
  actionButton: (variant) => ({
    padding: '6px 12px',
    borderRadius: '6px',
    border: 'none',
    fontSize: '14px',
    fontWeight: '500',
    cursor: 'pointer',
    backgroundColor: variant === 'danger' ? '#fee2e2' : '#f3f4f6',
    color: variant === 'danger' ? '#ef4444' : '#4b5563',
  }),
};