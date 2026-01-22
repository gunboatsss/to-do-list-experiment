import { useState } from 'react'
import { useWeb3 } from '../contexts/Web3Context'
import LoadingSpinner from './LoadingSpinner'
import styles from '../styles/ToDoListManager.module.css'

function ToDoListManager({ onToDoListSelected }) {
  const { 
    account, 
    createToDoList, 
    myToDoLists, 
    contractAddress, 
    selectToDoList, 
    loading 
  } = useWeb3()
  
  const [creating, setCreating] = useState(false)

  const handleCreateToDoList = async () => {
    if (!account) return
    
    try {
      setCreating(true)
      const receipt = await createToDoList()
      
      // The factory event will automatically refresh the list
      // Find the new contract and select it
      setTimeout(async () => {
        if (receipt.events && receipt.events[0]) {
          const newContractAddress = receipt.events[0].args.toDoListAddress
          await selectToDoList(newContractAddress)
          onToDoListSelected?.(newContractAddress)
        }
      }, 1000)
      
    } catch (error) {
      console.error('Failed to create ToDoList:', error)
    } finally {
      setCreating(false)
    }
  }

  const handleSelectToDoList = async (address) => {
    await selectToDoList(address)
    onToDoListSelected?.(address)
  }

  if (!account) {
    return (
      <div className={styles.container}>
        <p>Please connect your wallet to manage ToDoLists.</p>
      </div>
    )
  }

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h2>My ToDoLists</h2>
        <button 
          onClick={handleCreateToDoList}
          disabled={creating}
          className={styles.createButton}
        >
          {creating ? <LoadingSpinner small /> : 'Create New ToDoList'}
        </button>
      </div>

      <div className={styles.list}>
        {myToDoLists.length === 0 ? (
          <div className={styles.empty}>
            <p>You don't have any ToDoLists yet.</p>
            <p>Click "Create New ToDoList" to get started!</p>
          </div>
        ) : (
          <div className={styles.grid}>
            {myToDoLists.map((address, index) => (
              <div 
                key={address}
                className={`${styles.card} ${contractAddress === address ? styles.selected : ''}`}
                onClick={() => handleSelectToDoList(address)}
              >
                <h3>ToDoList #{index + 1}</h3>
                <p className={styles.address}>{address}</p>
                {contractAddress === address && (
                  <span className={styles.activeBadge}>Active</span>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {loading && (
        <div className={styles.loading}>
          <LoadingSpinner />
          <p>Loading your ToDoLists...</p>
        </div>
      )}
    </div>
  )
}

export default ToDoListManager