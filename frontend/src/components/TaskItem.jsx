import React, { useState } from 'react'
import { useWeb3 } from '../contexts/Web3Context'
import { contractMethods } from '../utils/contract'
import styles from '../styles/TaskItem.module.css'

const TaskItem = ({ taskId, taskText, isCompleted, onTaskUpdated, onTaskDeleted }) => {
  const { contract, signer, isOwner } = useWeb3()
  const [isEditing, setIsEditing] = useState(false)
  const [editText, setEditText] = useState(taskText)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const handleToggleComplete = async () => {
    if (!isOwner) {
      setError('Only the contract owner can modify tasks')
      return
    }

    try {
      setLoading(true)
      setError(null)
      
      if (isCompleted) {
        // Unmark as complete (markCompletes with empty array would work, but we need a different approach)
        // Since the contract only has markCompletes, we'll treat this as unmarking
        // This is a limitation of the current contract design
        setError('Cannot unmark completed tasks with current contract')
      } else {
        await contractMethods.markCompletes(contract, [taskId], signer)
      }
      
      if (onTaskUpdated) {
        onTaskUpdated()
      }
    } catch (err) {
      console.error('Failed to toggle task completion:', err)
      setError(err.message || 'Failed to update task')
    } finally {
      setLoading(false)
    }
  }

  const handleEdit = async () => {
    if (!isOwner) {
      setError('Only the contract owner can edit tasks')
      return
    }

    if (editText.trim() === '') {
      setError('Task text cannot be empty')
      return
    }

    try {
      setLoading(true)
      setError(null)
      
      await contractMethods.changeTasks(contract, [taskId], [editText.trim()], signer)
      
      setIsEditing(false)
      
      if (onTaskUpdated) {
        onTaskUpdated()
      }
    } catch (err) {
      console.error('Failed to edit task:', err)
      setError(err.message || 'Failed to edit task')
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async () => {
    if (!isOwner) {
      setError('Only the contract owner can delete tasks')
      return
    }

    if (!confirm('Are you sure you want to delete this task?')) {
      return
    }

    try {
      setLoading(true)
      setError(null)
      
      await contractMethods.deleteTasks(contract, [taskId], signer)
      
      if (onTaskDeleted) {
        onTaskDeleted(taskId)
      }
    } catch (err) {
      console.error('Failed to delete task:', err)
      setError(err.message || 'Failed to delete task')
    } finally {
      setLoading(false)
    }
  }

  const cancelEdit = () => {
    setIsEditing(false)
    setEditText(taskText)
    setError(null)
  }

  return (
    <div className={`${styles.taskItem} ${isCompleted ? styles.completed : ''} ${loading ? styles.loading : ''}`}>
      <div className={styles.taskContent}>
        <div className={styles.taskStatus}>
          <input
            type="checkbox"
            checked={isCompleted}
            onChange={handleToggleComplete}
            disabled={!isOwner || loading}
            className={styles.taskCheckbox}
          />
        </div>
        
        <div className={styles.taskTextContainer}>
          {isEditing ? (
            <input
              type="text"
              value={editText}
              onChange={(e) => setEditText(e.target.value)}
              className={styles.taskEditInput}
              disabled={loading}
              autoFocus
            />
          ) : (
            <span className={`${styles.taskText} ${isCompleted ? styles.completedText : ''}`}>
              {taskText}
            </span>
          )}
        </div>
        
        <div className={styles.taskMeta}>
          <span className={styles.taskId}>#{taskId}</span>
        </div>
      </div>
      
      {error && <div className="error-message">{error}</div>}
      
      {isOwner && (
        <div className={styles.taskActions}>
          {isEditing ? (
            <>
              <button
                onClick={handleEdit}
                disabled={loading || editText.trim() === ''}
                className={styles.saveButton}
              >
                {loading ? 'Saving...' : 'Save'}
              </button>
              <button
                onClick={cancelEdit}
                disabled={loading}
                className={styles.cancelButton}
              >
                Cancel
              </button>
            </>
          ) : (
            <>
              <button
                onClick={() => setIsEditing(true)}
                disabled={loading}
                className={styles.editButton}
              >
                Edit
              </button>
              <button
                onClick={handleDelete}
                disabled={loading}
                className={styles.deleteButton}
              >
                Delete
              </button>
            </>
          )}
        </div>
      )}
    </div>
  )
}

export default TaskItem