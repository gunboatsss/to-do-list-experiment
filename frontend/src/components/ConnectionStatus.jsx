import React from 'react'
import { useWeb3 } from '../contexts/Web3Context'

const ConnectionStatus = () => {
  const { 
    isConnected, 
    isCorrectNetwork, 
    account, 
    isOwner, 
    loading, 
    error, 
    connect, 
    disconnect, 
    switchNetwork 
  } = useWeb3()

  if (loading) {
    return (
      <div className="connection-status loading">
        <div className="loading-spinner">Loading...</div>
      </div>
    )
  }

  if (!isConnected) {
    return (
      <div className="connection-status disconnected">
        {error && <div className="error-message">{error}</div>}
        <button onClick={connect} className="connect-button">
          Connect MetaMask
        </button>
      </div>
    )
  }

  if (!isCorrectNetwork) {
    return (
      <div className="connection-status wrong-network">
        <div className="network-warning">
          Please switch to Anvil Local network
        </div>
        <button onClick={switchNetwork} className="switch-network-button">
          Switch Network
        </button>
      </div>
    )
  }

  return (
    <div className="connection-status connected">
      <div className="connection-info">
        <div className="account-info">
          <span className="account-label">Account:</span>
          <span className="account-address">
            {`${account.slice(0, 6)}...${account.slice(-4)}`}
          </span>
          {isOwner && <span className="owner-badge">Owner</span>}
        </div>
        <div className="network-status">
          <span className="network-indicator connected"></span>
          <span className="network-name">Anvil Local</span>
        </div>
      </div>
      <button onClick={disconnect} className="disconnect-button">
        Disconnect
      </button>
    </div>
  )
}

export default ConnectionStatus