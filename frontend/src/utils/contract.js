import { ethers } from 'ethers'
import { FACTORY_ADDRESS, LEGACY_CONTRACT_ADDRESS } from './constants'
import abi from './abi.json'
import factoryAbi from './factoryAbi.json'

export const createFactoryContract = (signerOrProvider) => {
  if (!signerOrProvider) {
    throw new Error('Signer or provider is required')
  }

  return new ethers.Contract(FACTORY_ADDRESS, factoryAbi, signerOrProvider)
}

export const createToDoListContract = (address, signerOrProvider) => {
  if (!signerOrProvider || !address) {
    throw new Error('Signer or provider and contract address are required')
  }

  return new ethers.Contract(address, abi, signerOrProvider)
}

export const createContract = (signerOrProvider) => {
  if (!signerOrProvider) {
    throw new Error('Signer or provider is required')
  }

  return new ethers.Contract(LEGACY_CONTRACT_ADDRESS, abi, signerOrProvider)
}

export const contractMethods = {
  // Read operations
  getTaskCount: async (contract) => {
    return await contract.taskCount()
  },

  getTask: async (contract, taskId) => {
    return await contract.getTask(taskId)
  },

  getAllTasks: async (contract) => {
    return await contract.getAllTasks()
  },

  getOwner: async (contract) => {
    return await contract.OWNER()
  },

  // Write operations
  addTasks: async (contract, tasks, signer) => {
    const contractWithSigner = contract.connect(signer)
    const tx = await contractWithSigner.addTasks(tasks)
    return await tx.wait()
  },

  markCompletes: async (contract, taskIds, signer) => {
    const contractWithSigner = contract.connect(signer)
    const tx = await contractWithSigner.markCompletes(taskIds)
    return await tx.wait()
  },

  changeTasks: async (contract, taskIds, newTasks, signer) => {
    const contractWithSigner = contract.connect(signer)
    const tx = await contractWithSigner.changeTasks(taskIds, newTasks)
    return await tx.wait()
  },

  deleteTasks: async (contract, taskIds, signer) => {
    const contractWithSigner = contract.connect(signer)
    const tx = await contractWithSigner.deleteTasks(taskIds)
    return await tx.wait()
  },
}

// Event listeners
export const setupEventListeners = (contract, callbacks) => {
  if (!contract) return

  contract.on('TaskAdded', (taskId, task) => {
    if (callbacks.onTaskAdded) {
      callbacks.onTaskAdded(Number(taskId), task)
    }
  })

  contract.on('TaskCompleted', (taskId) => {
    if (callbacks.onTaskCompleted) {
      callbacks.onTaskCompleted(Number(taskId))
    }
  })

  contract.on('TaskChanged', (taskId, newTask) => {
    if (callbacks.onTaskChanged) {
      callbacks.onTaskChanged(Number(taskId), newTask)
    }
  })

  contract.on('TaskDeleted', (taskId) => {
    if (callbacks.onTaskDeleted) {
      callbacks.onTaskDeleted(Number(taskId))
    }
  })
}

// Factory contract methods
export const factoryMethods = {
  createToDoList: async (factoryContract, signer) => {
    const contractWithSigner = factoryContract.connect(signer)
    const tx = await contractWithSigner.createToDoList()
    const receipt = await tx.wait()
    return receipt
  },

  getToDoLists: async (factoryContract) => {
    return await factoryContract.getToDoLists()
  },

  getToDoListsByOwner: async (factoryContract, owner) => {
    return await factoryContract.getToDoListsByOwner(owner)
  }
}

// Factory event listeners
export const setupFactoryEventListeners = (factoryContract, callbacks) => {
  if (!factoryContract) return

  factoryContract.on('ToDoListCreated', (owner, toDoListAddress) => {
    if (callbacks.onToDoListCreated) {
      callbacks.onToDoListCreated(owner, toDoListAddress)
    }
  })
}

export const removeFactoryEventListeners = (factoryContract) => {
  if (!factoryContract) return
  
  factoryContract.removeAllListeners('ToDoListCreated')
}

export const removeEventListeners = (contract) => {
  if (!contract) return
  
  contract.removeAllListeners('TaskAdded')
  contract.removeAllListeners('TaskCompleted')
  contract.removeAllListeners('TaskChanged')
  contract.removeAllListeners('TaskDeleted')
}