import { useState, useEffect, useCallback } from 'react'
import { useContract } from './useContract'
import { useWeb3 } from '../contexts/Web3Context'

export const useTasks = () => {
  const { isOwner } = useWeb3()
  const contractHook = useContract()
  const [tasks, setTasks] = useState([])
  const [refreshTrigger, setRefreshTrigger] = useState(0)

  // Transform raw contract data to task objects
  const transformTaskData = useCallback((taskTexts, completedStatuses) => {
    return taskTexts
      .map((text, index) => ({
        id: index,
        text: text.trim(),
        isCompleted: completedStatuses[index],
      }))
      .filter(task => task.text !== '') // Filter out empty tasks
      .sort((a, b) => {
        // Sort by completion status first, then by ID
        if (a.isCompleted !== b.isCompleted) {
          return a.isCompleted ? 1 : -1
        }
        return a.id - b.id
      })
  }, [])

  // Fetch all tasks
  const fetchTasks = useCallback(async () => {
    try {
      const result = await contractHook.getAllTasks()
      if (result && result.tasks && result.completed) {
        const transformedTasks = transformTaskData(result.tasks, result.completed)
        setTasks(transformedTasks)
        return transformedTasks
      }
      return []
    } catch (error) {
      console.error('Failed to fetch tasks:', error)
      setTasks([])
      return []
    }
  }, [contractHook, transformTaskData])

  // Initial fetch and refresh on trigger
  useEffect(() => {
    fetchTasks()
  }, [fetchTasks, refreshTrigger])

  // Listen for global events
  useEffect(() => {
    const handleTaskAdded = () => {
      setRefreshTrigger(prev => prev + 1)
    }

    const handleTaskCompleted = () => {
      setRefreshTrigger(prev => prev + 1)
    }

    const handleTaskChanged = () => {
      setRefreshTrigger(prev => prev + 1)
    }

    const handleTaskDeleted = () => {
      setRefreshTrigger(prev => prev + 1)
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
  }, [])

  // Add new tasks
  const addTasks = useCallback(async (taskTexts) => {
    if (!isOwner) {
      throw new Error('Only the contract owner can add tasks')
    }

    const validTasks = taskTexts.filter(text => text.trim() !== '')
    if (validTasks.length === 0) {
      throw new Error('At least one valid task is required')
    }

    const result = await contractHook.addTasks(validTasks)
    if (result) {
      setRefreshTrigger(prev => prev + 1)
      return result
    }
    throw new Error(contractHook.error || 'Failed to add tasks')
  }, [contractHook, isOwner])

  // Mark tasks as complete
  const markTasksComplete = useCallback(async (taskIds) => {
    if (!isOwner) {
      throw new Error('Only the contract owner can complete tasks')
    }

    const result = await contractHook.markCompletes(taskIds)
    if (result) {
      setRefreshTrigger(prev => prev + 1)
      return result
    }
    throw new Error(contractHook.error || 'Failed to mark tasks complete')
  }, [contractHook, isOwner])

  // Edit existing tasks
  const editTasks = useCallback(async (taskIds, newTasks) => {
    if (!isOwner) {
      throw new Error('Only the contract owner can edit tasks')
    }

    if (taskIds.length !== newTasks.length) {
      throw new Error('Task IDs and new tasks arrays must have the same length')
    }

    const validNewTasks = newTasks.map(text => text.trim())
    const result = await contractHook.changeTasks(taskIds, validNewTasks)
    if (result) {
      setRefreshTrigger(prev => prev + 1)
      return result
    }
    throw new Error(contractHook.error || 'Failed to edit tasks')
  }, [contractHook, isOwner])

  // Delete tasks
  const deleteTasks = useCallback(async (taskIds) => {
    if (!isOwner) {
      throw new Error('Only the contract owner can delete tasks')
    }

    const result = await contractHook.deleteTasks(taskIds)
    if (result) {
      setRefreshTrigger(prev => prev + 1)
      return result
    }
    throw new Error(contractHook.error || 'Failed to delete tasks')
  }, [contractHook, isOwner])

  // Computed values
  const taskStats = {
    total: tasks.length,
    completed: tasks.filter(task => task.isCompleted).length,
    pending: tasks.filter(task => !task.isCompleted).length,
  }

  const taskLists = {
    all: tasks,
    pending: tasks.filter(task => !task.isCompleted),
    completed: tasks.filter(task => task.isCompleted),
  }

  return {
    // State
    tasks,
    loading: contractHook.loading,
    error: contractHook.error,
    
    // Computed
    taskStats,
    taskLists,
    
    // Actions
    fetchTasks,
    refreshTasks: () => setRefreshTrigger(prev => prev + 1),
    
    // Contract actions
    addTasks,
    markTasksComplete,
    editTasks,
    deleteTasks,
    
    // Helper for components to re-fetch
    refreshTrigger,
  }
}