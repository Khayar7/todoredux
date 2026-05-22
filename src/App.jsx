import React, { useReducer, useState } from 'react';
 
// ============ REDUX STORE ============
const ADD_TASK = 'ADD_TASK';
const REMOVE_TASK = 'REMOVE_TASK';
const TOGGLE_TASK = 'TOGGLE_TASK';
const EDIT_TASK = 'EDIT_TASK';
const SET_FILTER = 'SET_FILTER';
 
// Action Creators
const addTask = (description) => ({
  type: ADD_TASK,
  payload: {
    id: Date.now(),
    description,
    isDone: false,
  },
});
 
const removeTask = (id) => ({
  type: REMOVE_TASK,
  payload: id,
});
 
const toggleTask = (id) => ({
  type: TOGGLE_TASK,
  payload: id,
});
 
const editTask = (id, description) => ({
  type: EDIT_TASK,
  payload: { id, description },
});
 
const setFilter = (filter) => ({
  type: SET_FILTER,
  payload: filter,
});
 
// Reducer
const initialState = {
  tasks: [],
  filter: 'all',
};
 
const todoReducer = (state = initialState, action) => {
  switch (action.type) {
    case ADD_TASK:
      return {
        ...state,
        tasks: [...state.tasks, action.payload],
      };
    case REMOVE_TASK:
      return {
        ...state,
        tasks: state.tasks.filter((task) => task.id !== action.payload),
      };
    case TOGGLE_TASK:
      return {
        ...state,
        tasks: state.tasks.map((task) =>
          task.id === action.payload
            ? { ...task, isDone: !task.isDone }
            : task
        ),
      };
    case EDIT_TASK:
      return {
        ...state,
        tasks: state.tasks.map((task) =>
          task.id === action.payload.id
            ? { ...task, description: action.payload.description }
            : task
        ),
      };
    case SET_FILTER:
      return {
        ...state,
        filter: action.payload,
      };
    default:
      return state;
  }
};
 
const getFilteredTasks = (tasks, filter) => {
  if (filter === 'completed') {
    return tasks.filter((task) => task.isDone);
  }
  if (filter === 'pending') {
    return tasks.filter((task) => !task.isDone);
  }
  return tasks;
};
 
// ============ COMPOSANT AddTask ============
function AddTask({ dispatch }) {
  const [input, setInput] = useState('');
 
  const handleAddTask = () => {
    if (input.trim()) {
      dispatch(addTask(input));
      setInput('');
    }
  };
 
  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleAddTask();
    }
  };
 
  return (
    <div className="add-task-container">
      <h2>Ajouter une tâche</h2>
      <div className="input-group">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder="Entrez une nouvelle tâche..."
          className="input-field"
        />
        <button onClick={handleAddTask} className="btn btn-primary">
          Ajouter
        </button>
      </div>
    </div>
  );
}
 
// ============ COMPOSANT Task ============
function Task({ task, onToggle, onEdit, onDelete }) {
  const [isEditing, setIsEditing] = useState(false);
  const [editText, setEditText] = useState(task.description);
 
  const handleSaveEdit = () => {
    if (editText.trim()) {
      onEdit(task.id, editText);
      setIsEditing(false);
    }
  };
 
  const handleCancelEdit = () => {
    setEditText(task.description);
    setIsEditing(false);
  };
 
  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleSaveEdit();
    } else if (e.key === 'Escape') {
      handleCancelEdit();
    }
  };
 
  return (
    <div className={`task ${task.isDone ? 'completed' : ''}`}>
      <div className="task-checkbox">
        <input
          type="checkbox"
          checked={task.isDone}
          onChange={() => onToggle(task.id)}
          className="checkbox"
        />
      </div>
 
      <div className="task-content">
        {isEditing ? (
          <div className="edit-container">
            <input
              type="text"
              value={editText}
              onChange={(e) => setEditText(e.target.value)}
              onKeyPress={handleKeyPress}
              className="edit-input"
              autoFocus
            />
          </div>
        ) : (
          <span className={`task-text ${task.isDone ? 'strikethrough' : ''}`}>
            {task.description}
          </span>
        )}
      </div>
 
      <div className="task-actions">
        {isEditing ? (
          <>
            <button
              onClick={handleSaveEdit}
              className="btn btn-success btn-small"
            >
              ✓
            </button>
            <button
              onClick={handleCancelEdit}
              className="btn btn-secondary btn-small"
            >
              ✕
            </button>
          </>
        ) : (
          <>
            <button
              onClick={() => setIsEditing(true)}
              className="btn btn-info btn-small"
            >
              Modifier
            </button>
            <button
              onClick={() => onDelete(task.id)}
              className="btn btn-danger btn-small"
            >
              Supprimer
            </button>
          </>
        )}
      </div>
    </div>
  );
}
 
// ============ COMPOSANT ListTask ============
function ListTask({ tasks, filter, onToggle, onEdit, onDelete, onFilterChange }) {
  const filteredTasks = getFilteredTasks(tasks, filter);
 
  return (
    <div className="list-task-container">
      <h2>Mes Tâches</h2>
 
      <div className="filter-buttons">
        <button
          className={`btn ${filter === 'all' ? 'btn-active' : 'btn-secondary'}`}
          onClick={() => onFilterChange('all')}
        >
          Toutes ({tasks.length})
        </button>
        <button
          className={`btn ${filter === 'pending' ? 'btn-active' : 'btn-secondary'}`}
          onClick={() => onFilterChange('pending')}
        >
          En attente ({tasks.filter((t) => !t.isDone).length})
        </button>
        <button
          className={`btn ${filter === 'completed' ? 'btn-active' : 'btn-secondary'}`}
          onClick={() => onFilterChange('completed')}
        >
          Complétées ({tasks.filter((t) => t.isDone).length})
        </button>
      </div>
 
      {filteredTasks.length === 0 ? (
        <p className="no-tasks">Aucune tâche à afficher</p>
      ) : (
        <div className="tasks-list">
          {filteredTasks.map((task) => (
            <Task
              key={task.id}
              task={task}
              onToggle={onToggle}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          ))}
        </div>
      )}
    </div>
  );
}
 
// ============ COMPOSANT PRINCIPAL App ============
export default function TodoApp() {
  const [state, dispatch] = useReducer(todoReducer, initialState);
 
  return (
    <div className="app-container">
      <header className="app-header">
        <h1>📝 Application ToDo avec Redux</h1>
        <p>Gérez vos tâches facilement</p>
      </header>
 
      <main className="app-main">
        <AddTask dispatch={dispatch} />
 
        <ListTask
          tasks={state.tasks}
          filter={state.filter}
          onToggle={(id) => dispatch(toggleTask(id))}
          onEdit={(id, description) => dispatch(editTask(id, description))}
          onDelete={(id) => dispatch(removeTask(id))}
          onFilterChange={(filter) => dispatch(setFilter(filter))}
        />
      </main>
 
      <style>{`
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }
 
        body {
          font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          min-height: 100vh;
          padding: 20px;
        }
 
        .app-container {
          max-width: 800px;
          margin: 0 auto;
          background: white;
          border-radius: 15px;
          box-shadow: 0 10px 40px rgba(0, 0, 0, 0.2);
          overflow: hidden;
        }
 
        .app-header {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          padding: 40px 20px;
          text-align: center;
        }
 
        .app-header h1 {
          font-size: 2.5em;
          margin-bottom: 10px;
        }
 
        .app-header p {
          font-size: 1.1em;
          opacity: 0.9;
        }
 
        .app-main {
          padding: 30px 20px;
        }
 
        .add-task-container,
        .list-task-container {
          margin-bottom: 30px;
        }
 
        h2 {
          color: #333;
          margin-bottom: 20px;
          font-size: 1.5em;
        }
 
        .input-group {
          display: flex;
          gap: 10px;
          margin-bottom: 20px;
        }
 
        .input-field {
          flex: 1;
          padding: 12px 15px;
          border: 2px solid #e0e0e0;
          border-radius: 8px;
          font-size: 1em;
          transition: all 0.3s;
        }
 
        .input-field:focus {
          outline: none;
          border-color: #667eea;
          box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
        }
 
        .filter-buttons {
          display: flex;
          gap: 10px;
          margin-bottom: 20px;
          flex-wrap: wrap;
        }
 
        .btn {
          padding: 10px 15px;
          border: none;
          border-radius: 6px;
          cursor: pointer;
          font-size: 0.95em;
          font-weight: 500;
          transition: all 0.3s;
        }
 
        .btn-primary {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          padding: 12px 25px;
        }
 
        .btn-primary:hover {
          transform: translateY(-2px);
          box-shadow: 0 5px 15px rgba(102, 126, 234, 0.4);
        }
 
        .btn-secondary {
          background: #f0f0f0;
          color: #333;
          border: 1px solid #e0e0e0;
        }
 
        .btn-secondary:hover {
          background: #e8e8e8;
        }
 
        .btn-active {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
        }
 
        .btn-info {
          background: #2196F3;
          color: white;
        }
 
        .btn-info:hover {
          background: #1976D2;
        }
 
        .btn-danger {
          background: #f44336;
          color: white;
        }
 
        .btn-danger:hover {
          background: #da190b;
        }
 
        .btn-success {
          background: #4CAF50;
          color: white;
        }
 
        .btn-success:hover {
          background: #388E3C;
        }
 
        .btn-small {
          padding: 6px 12px;
          font-size: 0.85em;
        }
 
        .tasks-list {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }
 
        .task {
          display: flex;
          align-items: center;
          gap: 15px;
          padding: 15px;
          background: #f9f9f9;
          border-radius: 8px;
          border-left: 4px solid #667eea;
          transition: all 0.3s;
        }
 
        .task:hover {
          background: #f0f0f0;
          transform: translateX(5px);
        }
 
        .task.completed {
          opacity: 0.6;
          background: #f5f5f5;
        }
 
        .task-checkbox {
          flex-shrink: 0;
        }
 
        .checkbox {
          width: 20px;
          height: 20px;
          cursor: pointer;
        }
 
        .task-content {
          flex: 1;
        }
 
        .task-text {
          font-size: 1em;
          color: #333;
        }
 
        .task-text.strikethrough {
          text-decoration: line-through;
          color: #999;
        }
 
        .edit-container {
          flex: 1;
        }
 
        .edit-input {
          width: 100%;
          padding: 8px 10px;
          border: 2px solid #667eea;
          border-radius: 4px;
          font-size: 1em;
        }
 
        .edit-input:focus {
          outline: none;
          box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
        }
 
        .task-actions {
          display: flex;
          gap: 8px;
          flex-shrink: 0;
        }
 
        .no-tasks {
          text-align: center;
          color: #999;
          padding: 40px 20px;
          font-size: 1.1em;
        }
 
        @media (max-width: 600px) {
          .app-header h1 {
            font-size: 1.8em;
          }
 
          .input-group {
            flex-direction: column;
          }
 
          .task {
            flex-wrap: wrap;
          }
 
          .task-actions {
            width: 100%;
            justify-content: flex-end;
          }
        }
      `}</style>
    </div>
  );
}