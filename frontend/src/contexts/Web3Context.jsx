import { createContext, useContext, useReducer, useEffect } from 'react'
import { useMetaMask } from '../hooks/useMetaMask'
import { 
  createFactoryContract, 
  createToDoListContract,
  setupEventListeners, 
  removeEventListeners,
  setupFactoryEventListeners,
  removeFactoryEventListeners,
  factoryMethods 
} from '../utils/contract'

const Web3Context = createContext()

// Initial state
const initialState = {
  factoryContract: null,
  contract: null,
  contractAddress: null,
  signer: null,
  owner: null,
  isOwner: false,
  myToDoLists: [],
  loading: false,
  error: null,
}

// Action types
const ACTIONS = {
  SET_FACTORY_CONTRACT: 'SET_FACTORY_CONTRACT',
  SET_CONTRACT: 'SET_CONTRACT',
  SET_CONTRACT_ADDRESS: 'SET_CONTRACT_ADDRESS',
  SET_SIGNER: 'SET_SIGNER',
  SET_OWNER: 'SET_OWNER',
  SET_IS_OWNER: 'SET_IS_OWNER',
  SET_MY_TODOLISTS: 'SET_MY_TODOLISTS',
  SET_LOADING: 'SET_LOADING',
  SET_ERROR: 'SET_ERROR',
  RESET: 'RESET',
}

// Reducer
const web3Reducer = (state, action) => {
  switch (action.type) {
    case ACTIONS.SET_FACTORY_CONTRACT:
      return { ...state, factoryContract: action.payload }
    case ACTIONS.SET_CONTRACT:
      return { ...state, contract: action.payload }
    case ACTIONS.SET_CONTRACT_ADDRESS:
      return { ...state, contractAddress: action.payload }
    case ACTIONS.SET_SIGNER:
      return { ...state, signer: action.payload }
    case ACTIONS.SET_OWNER:
      return { ...state, owner: action.payload }
    case ACTIONS.SET_IS_OWNER:
      return { ...state, isOwner: action.payload }
    case ACTIONS.SET_MY_TODOLISTS:
      return { ...state, myToDoLists: action.payload }
    case ACTIONS.SET_LOADING:
      return { ...state, loading: action.payload }
    case ACTIONS.SET_ERROR:
      return { ...state, error: action.payload }
    case ACTIONS.RESET:
      return initialState
    default:
      return state
  }
}

// Provider component
export const Web3Provider = ({ children }) => {
  const [state, dispatch] = useReducer(web3Reducer, initialState)
  const metaMask = useMetaMask()

  // Initialize contracts when connected
  useEffect(() => {
    const initializeContracts = async () => {
      if (metaMask.isConnected && metaMask.isCorrectNetwork && metaMask.provider) {
        try {
          dispatch({ type: ACTIONS.SET_LOADING, payload: true })
          dispatch({ type: ACTIONS.SET_ERROR, payload: null })

          const signer = await metaMask.provider.getSigner()
          const factoryContract = createFactoryContract(signer)

          // Set up factory contract and event listeners
          dispatch({ type: ACTIONS.SET_FACTORY_CONTRACT, payload: factoryContract })
          dispatch({ type: ACTIONS.SET_SIGNER, payload: signer })

          setupFactoryEventListeners(factoryContract, {
            onToDoListCreated: (owner, toDoListAddress) => {
              console.log('ToDoListCreated event:', owner, toDoListAddress)
              if (metaMask.account && owner.toLowerCase() === metaMask.account.toLowerCase()) {
                // Refresh user's ToDoList when they create a new one
                refreshUserToDoLists(factoryContract, metaMask.account)
              }
              window.dispatchEvent(new CustomEvent('toDoListCreated', { 
                detail: { owner, toDoListAddress } 
              }))
            },
          })

          // Load user's ToDoLists
          await refreshUserToDoLists(factoryContract, metaMask.account)

        } catch (error) {
          console.error('Failed to initialize contracts:', error)
          dispatch({ type: ACTIONS.SET_ERROR, payload: 'Failed to initialize contracts' })
        } finally {
          dispatch({ type: ACTIONS.SET_LOADING, payload: false })
        }
      } else {
        // Clean up when disconnected
        if (state.factoryContract) {
          removeFactoryEventListeners(state.factoryContract)
        }
        if (state.contract) {
          removeEventListeners(state.contract)
        }
        dispatch({ type: ACTIONS.RESET })
      }
    }

    initializeContracts()
  }, [metaMask.isConnected, metaMask.isCorrectNetwork, metaMask.provider, metaMask.account])

  // Helper function to refresh user's ToDoLists
  const refreshUserToDoLists = async (factoryContract, account) => {
    if (!factoryContract || !account) return
    
    try {
      const userToDoLists = await factoryMethods.getToDoListsByOwner(factoryContract, account)
      dispatch({ type: ACTIONS.SET_MY_TODOLISTS, payload: userToDoLists })

      // If user has ToDoLists and no contract is selected, select the first one
      if (userToDoLists.length > 0 && !state.contract) {
        await selectToDoList(userToDoLists[userToDoLists.length - 1]) // Select the newest one
      }
    } catch (error) {
      console.error('Failed to refresh user ToDoLists:', error)
    }
  }

  // Function to select a ToDoList
  const selectToDoList = async (contractAddress) => {
    if (!state.signer || !contractAddress) return

    try {
      // Clean up previous contract event listeners
      if (state.contract) {
        removeEventListeners(state.contract)
      }

      const contract = createToDoListContract(contractAddress, state.signer)
      const ownerAddress = await contract.OWNER()
      
      dispatch({ type: ACTIONS.SET_CONTRACT, payload: contract })
      dispatch({ type: ACTIONS.SET_CONTRACT_ADDRESS, payload: contractAddress })
      dispatch({ type: ACTIONS.SET_OWNER, payload: ownerAddress })
      dispatch({ 
        type: ACTIONS.SET_IS_OWNER, 
        payload: metaMask.account?.toLowerCase() === ownerAddress.toLowerCase() 
      })

      // Set up event listeners for the selected contract
      setupEventListeners(contract, {
        onTaskAdded: (taskId, task) => {
          console.log('TaskAdded event:', taskId, task)
          window.dispatchEvent(new CustomEvent('taskAdded', { 
            detail: { taskId, task, contractAddress } 
          }))
        },
        onTaskCompleted: (taskId) => {
          console.log('TaskCompleted event:', taskId)
          window.dispatchEvent(new CustomEvent('taskCompleted', { 
            detail: { taskId, contractAddress } 
          }))
        },
        onTaskChanged: (taskId, newTask) => {
          console.log('TaskChanged event:', taskId, newTask)
          window.dispatchEvent(new CustomEvent('taskChanged', { 
            detail: { taskId, newTask, contractAddress } 
          }))
        },
        onTaskDeleted: (taskId) => {
          console.log('TaskDeleted event:', taskId)
          window.dispatchEvent(new CustomEvent('taskDeleted', { 
            detail: { taskId, contractAddress } 
          }))
        },
      })

      return contract
    } catch (error) {
      console.error('Failed to select ToDoList:', error)
      dispatch({ type: ACTIONS.SET_ERROR, payload: 'Failed to select ToDoList' })
      return null
    }
  }

  // Update owner status when account changes
  useEffect(() => {
    if (state.owner && metaMask.account) {
      dispatch({ 
        type: ACTIONS.SET_IS_OWNER, 
        payload: metaMask.account.toLowerCase() === state.owner.toLowerCase() 
      })
    }
  }, [metaMask.account, state.owner])

  const value = {
    // State
    ...state,
    
    // MetaMask state and methods
    ...metaMask,
    
    // Factory methods
    createToDoList: async () => {
      if (!state.factoryContract || !state.signer) {
        throw new Error('Factory contract not initialized')
      }
      return await factoryMethods.createToDoList(state.factoryContract, state.signer)
    },
    
    // ToDoList selection
    selectToDoList,
    
    // Additional computed state
    isReady: metaMask.isConnected && metaMask.isCorrectNetwork && state.factoryContract !== null,
    hasToDoList: state.myToDoLists.length > 0,
  }

  return <Web3Context.Provider value={value}>{children}</Web3Context.Provider>
}

// Custom hook to use the Web3 context
export const useWeb3 = () => {
  const context = useContext(Web3Context)
  if (!context) {
    throw new Error('useWeb3 must be used within a Web3Provider')
  }
  return context
}