import React from 'react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { Web3Provider, useWeb3 } from './contexts/Web3Context'
import ConnectionStatus from './components/ConnectionStatus'
import TaskList from './components/TaskList'
import AddTaskForm from './components/AddTaskForm'
import ToDoListManager from './components/ToDoListManager'
import './App.css'
import styles from './styles/App.module.css'

// Create a client for React Query
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 3,
      retryDelay: attemptIndex => Math.min(1000 * 2 ** attemptIndex, 30000),
      staleTime: 30000, // 30 seconds
      refetchOnWindowFocus: false,
    },
    mutations: {
      retry: 1,
    },
  },
})

// Inner component that uses Web3 context
function AppContent() {
  const { isConnected, hasToDoList, isReady } = useWeb3()
  const [refreshTrigger, setRefreshTrigger] = React.useState(0)

  const handleTaskAdded = () => {
    setRefreshTrigger(prev => prev + 1)
    // Invalidate relevant queries
    queryClient.invalidateQueries({ queryKey: ['tasks'] })
  }

  const handleToDoListSelected = () => {
    // Refresh tasks when a new ToDoList is selected
    setRefreshTrigger(prev => prev + 1)
    queryClient.invalidateQueries({ queryKey: ['tasks'] })
  }

  return (
    <div className={styles.app}>
      <div className={styles.container}>
        <header className={styles.header}>
          <div className={styles.headerContent}>
            <div>
              <h1 className={styles.title}>ToDoList DApp</h1>
              <p className={styles.subtitle}>Decentralized Task Management</p>
            </div>
            <ConnectionStatus />
          </div>
        </header>

        <main className={styles.main}>
          {/* ToDoList Management Section */}
          {isConnected && (
            <section className={styles.section}>
              <div className="card-header">
                <h2 className={styles.sectionTitle}>Manage ToDoLists</h2>
              </div>
              <div className="card-body">
                <ToDoListManager onToDoListSelected={handleToDoListSelected} />
              </div>
            </section>
          )}

          {/* Task Management - Only show if user has a ToDoList */}
          {isConnected && hasToDoList && (
            <>
              <section className={styles.section}>
                <div className="card-header">
                  <h2 className={styles.sectionTitle}>Add Tasks</h2>
                </div>
                <div className="card-body">
                  <AddTaskForm onTaskAdded={handleTaskAdded} />
                </div>
              </section>

              <section className={styles.section}>
                <div className="card-header">
                  <h2 className={styles.sectionTitle}>Your Tasks</h2>
                </div>
                <div className="card-body">
                  <TaskList refreshTrigger={refreshTrigger} />
                </div>
              </section>
            </>
          )}

          {/* Welcome message for new users */}
          {isConnected && !hasToDoList && isReady && (
            <section className={styles.section}>
              <div className="card-body">
                <div style={{ textAlign: 'center', padding: '2rem' }}>
                  <h3>Welcome to ToDoList DApp!</h3>
                  <p>Create your first ToDoList to get started with managing your tasks on the blockchain.</p>
                </div>
              </div>
            </section>
          )}

          {/* Not connected message */}
          {!isConnected && (
            <section className={styles.section}>
              <div className="card-body">
                <div style={{ textAlign: 'center', padding: '2rem' }}>
                  <h3>Connect Your Wallet</h3>
                  <p>Please connect your MetaMask wallet to start using the ToDoList DApp.</p>
                </div>
              </div>
            </section>
          )}
        </main>
      </div>
    </div>
  )
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Web3Provider>
        <AppContent />
      </Web3Provider>
    </QueryClientProvider>
  )
}

export default App