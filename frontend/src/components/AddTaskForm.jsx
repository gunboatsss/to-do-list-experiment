import React, { useState } from 'react'
import { useWeb3 } from '../contexts/Web3Context'
import { contractMethods } from '../utils/contract'
import styles from '../styles/AddTaskForm.module.css'

const AddTaskForm = ({ onTaskAdded }) => {
  const { contract, signer, isOwner } = useWeb3()
  const [tasks, setTasks] = useState([''])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const handleTaskChange = (index, value) => {
    const newTasks = [...tasks]
    newTasks[index] = value
    setTasks(newTasks)
  }

  const addTaskInput = () => {
    setTasks([...tasks, ''])
  }

  const removeTaskInput = (index) => {
    const newTasks = tasks.filter((_, i) => i !== index)
    setTasks(newTasks.length > 0 ? newTasks : [''])
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!isOwner) {
      setError('Only the contract owner can add tasks')
      return
    }

    const validTasks = tasks.filter(task => task.trim() !== '')
    if (validTasks.length === 0) {
      setError('Please enter at least one task')
      return
    }

    try {
      setLoading(true)
      setError(null)
      
      await contractMethods.addTasks(contract, validTasks, signer)
      
      // Reset form
      setTasks([''])
      
      if (onTaskAdded) {
        onTaskAdded(validTasks)
      }
    } catch (err) {
      console.error('Failed to add tasks:', err)
      setError(err.message || 'Failed to add tasks')
    } finally {
      setLoading(false)
    }
  }

  if (!isOwner) {
  return (
    <div className={styles.addTaskForm + ' ' + styles.restricted}>
      <div className={styles.restrictionMessage}>
        Only the contract owner can add tasks
      </div>
    </div>
  )
  }

  return (
    <div className={styles.addTaskForm}>
      <h3>Add New Tasks</h3>
      
      {error && <div className="error-message">{error}</div>}
      
      <form onSubmit={handleSubmit}>
        {tasks.map((task, index) => (
          <div key={index} className={styles.taskInputGroup}>
            <input
              type="text"
              value={task}
              onChange={(e) => handleTaskChange(index, e.target.value)}
              placeholder={`Task ${index + 1}`}
              className={styles.taskInput}
              disabled={loading}
            />
            {tasks.length > 1 && (
              <button
                type="button"
                onClick={() => removeTaskInput(index)}
                className={styles.removeTaskButton}
                disabled={loading}
              >
                ×
              </button>
            )}
          </div>
        ))}
        
        <div className={styles.formActions}>
          <button
            type="button"
            onClick={addTaskInput}
            className={styles.addInputButton}
            disabled={loading}
          >
            + Add Another Task
          </button>
          
          <button
            type="submit"
            className={styles.submitTasksButton}
            disabled={loading || tasks.every(task => task.trim() === '')}
          >
            {loading ? 'Adding...' : 'Add Tasks'}
          </button>
        </div>
      </form>
    </div>
  )
}

export default AddTaskForm