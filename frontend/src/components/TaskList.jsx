import React, { useState, useEffect } from 'react'
import { useWeb3 } from '../contexts/Web3Context'
import { contractMethods } from '../utils/contract'
import TaskItem from './TaskItem'
import styles from '../styles/TaskList.module.css'

const TaskList = ({ refreshTrigger }) => {
  const { contract, isReady } = useWeb3()
  const [tasks, setTasks] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchTasks = async () => {
    if (!contract || !isReady) return

    try {
      setLoading(true)
      setError(null)
      
      const [taskTexts, completedStatuses] = await contractMethods.getAllTasks(contract)
      
      const taskList = taskTexts.map((text, index) => ({
        id: index,
        text: text,
        isCompleted: completedStatuses[index],
      })).filter(task => task.text.trim() !== '') // Filter out empty tasks
      
      setTasks(taskList)
    } catch (err) {
      console.error('Failed to fetch tasks:', err)
      setError(err.message || 'Failed to fetch tasks')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchTasks()
  }, [contract, isReady, refreshTrigger])

  // Listen for contract events
  useEffect(() => {
    const handleTaskAdded = () => {
      fetchTasks()
    }

    const handleTaskCompleted = () => {
      fetchTasks()
    }

    const handleTaskChanged = () => {
      fetchTasks()
    }

    const handleTaskDeleted = () => {
      fetchTasks()
    }

    window.addEventListener('taskAdded', handleTaskAdded)
    window.addEventListener('taskCompleted', handleTaskCompleted)
    window.addEventListener('taskChanged', handleTaskChanged)
    window.addEventListener('taskDeleted', handleTaskDeleted)

    return () => {
      window.removeEventListener('taskAdded', handleTaskAdded)
      window.removeEventListener('taskCompleted', handleTaskCompleted)
      window.removeEventListener('taskChanged', handleTaskChanged)
      window.removeEventListener('taskDeleted', handleTaskDeleted)
    }
  }, [refreshTrigger])

  const handleTaskUpdated = () => {
    fetchTasks()
  }

  const handleTaskDeleted = (deletedTaskId) => {
    fetchTasks()
  }

  if (!isReady) {
    return (
      <div className={styles.taskList + ' ' + styles.notReady}>
        <div className={styles.connectionMessage}>
          Please connect your wallet to the correct network
        </div>
      </div>
    )
  }

  if (loading) {
    return (
      <div className={styles.taskList + ' ' + styles.loading}>
        <div className={styles.loadingSpinner}>Loading tasks...</div>
      </div>
    )
  }

  if (error) {
    return (
      <div className={styles.taskList + ' ' + styles.error}>
        <div className="error-message">{error}</div>
        <button onClick={fetchTasks} className={styles.retryButton}>
          Retry
        </button>
      </div>
    )
  }

  if (tasks.length === 0) {
    return (
      <div className={styles.taskList + ' ' + styles.empty}>
        <div className="empty-message">
          <h3>No tasks yet</h3>
          <p>Add your first task to get started!</p>
        </div>
      </div>
    )
  }

  const completedTasks = tasks.filter(task => task.isCompleted)
  const pendingTasks = tasks.filter(task => !task.isCompleted)

  return (
    <div className={styles.taskList}>
      <div className={styles.taskStats}>
        <span className={styles.totalTasks}>Total: {tasks.length}</span>
        <span className={styles.pendingTasks}>Pending: {pendingTasks.length}</span>
        <span className={styles.completedTasks}>Completed: {completedTasks.length}</span>
      </div>

      <div className={styles.taskSections}>
        {pendingTasks.length > 0 && (
          <div className={styles.taskSection}>
            <h4>Tasks to Do ({pendingTasks.length})</h4>
            <div className={styles.taskItems}>
              {pendingTasks.map(task => (
                <TaskItem
                  key={task.id}
                  taskId={task.id}
                  taskText={task.text}
                  isCompleted={task.isCompleted}
                  onTaskUpdated={handleTaskUpdated}
                  onTaskDeleted={handleTaskDeleted}
                />
              ))}
            </div>
          </div>
        )}

        {completedTasks.length > 0 && (
          <div className={styles.taskSection}>
            <h4>Completed ({completedTasks.length})</h4>
            <div className={styles.taskItems}>
              {completedTasks.map(task => (
                <TaskItem
                  key={task.id}
                  taskId={task.id}
                  taskText={task.text}
                  isCompleted={task.isCompleted}
                  onTaskUpdated={handleTaskUpdated}
                  onTaskDeleted={handleTaskDeleted}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default TaskList