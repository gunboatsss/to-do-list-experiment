import { useState, useEffect, useCallback } from 'react'
import { useWeb3 } from '../contexts/Web3Context'
import { contractMethods } from '../utils/contract'

export const useContract = () => {
  const { contract, signer, isReady } = useWeb3()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  // Read operations
  const getTaskCount = useCallback(async () => {
    if (!contract || !isReady) return null

    try {
      setLoading(true)
      setError(null)
      return await contractMethods.getTaskCount(contract)
    } catch (err) {
      setError(err.message || 'Failed to get task count')
      return null
    } finally {
      setLoading(false)
    }
  }, [contract, isReady])

  const getTask = useCallback(async (taskId) => {
    if (!contract || !isReady) return null

    try {
      setLoading(true)
      setError(null)
      return await contractMethods.getTask(contract, taskId)
    } catch (err) {
      setError(err.message || 'Failed to get task')
      return null
    } finally {
      setLoading(false)
    }
  }, [contract, isReady])

  const getAllTasks = useCallback(async () => {
    if (!contract || !isReady) return { tasks: [], completed: [] }

    try {
      setLoading(true)
      setError(null)
      return await contractMethods.getAllTasks(contract)
    } catch (err) {
      setError(err.message || 'Failed to get all tasks')
      return { tasks: [], completed: [] }
    } finally {
      setLoading(false)
    }
  }, [contract, isReady])

  const getOwner = useCallback(async () => {
    if (!contract || !isReady) return null

    try {
      setLoading(true)
      setError(null)
      return await contractMethods.getOwner(contract)
    } catch (err) {
      setError(err.message || 'Failed to get owner')
      return null
    } finally {
      setLoading(false)
    }
  }, [contract, isReady])

  // Write operations
  const addTasks = useCallback(async (tasks) => {
    if (!contract || !signer || !isReady) {
      setError('Contract not ready or signer not available')
      return null
    }

    try {
      setLoading(true)
      setError(null)
      return await contractMethods.addTasks(contract, tasks, signer)
    } catch (err) {
      setError(err.message || 'Failed to add tasks')
      return null
    } finally {
      setLoading(false)
    }
  }, [contract, signer, isReady])

  const markCompletes = useCallback(async (taskIds) => {
    if (!contract || !signer || !isReady) {
      setError('Contract not ready or signer not available')
      return null
    }

    try {
      setLoading(true)
      setError(null)
      return await contractMethods.markCompletes(contract, taskIds, signer)
    } catch (err) {
      setError(err.message || 'Failed to mark tasks complete')
      return null
    } finally {
      setLoading(false)
    }
  }, [contract, signer, isReady])

  const changeTasks = useCallback(async (taskIds, newTasks) => {
    if (!contract || !signer || !isReady) {
      setError('Contract not ready or signer not available')
      return null
    }

    if (taskIds.length !== newTasks.length) {
      setError('Task IDs and new tasks arrays must have the same length')
      return null
    }

    try {
      setLoading(true)
      setError(null)
      return await contractMethods.changeTasks(contract, taskIds, newTasks, signer)
    } catch (err) {
      setError(err.message || 'Failed to change tasks')
      return null
    } finally {
      setLoading(false)
    }
  }, [contract, signer, isReady])

  const deleteTasks = useCallback(async (taskIds) => {
    if (!contract || !signer || !isReady) {
      setError('Contract not ready or signer not available')
      return null
    }

    try {
      setLoading(true)
      setError(null)
      return await contractMethods.deleteTasks(contract, taskIds, signer)
    } catch (err) {
      setError(err.message || 'Failed to delete tasks')
      return null
    } finally {
      setLoading(false)
    }
  }, [contract, signer, isReady])

  return {
    // State
    loading,
    error,
    
    // Read operations
    getTaskCount,
    getTask,
    getAllTasks,
    getOwner,
    
    // Write operations
    addTasks,
    markCompletes,
    changeTasks,
    deleteTasks,
  }
}