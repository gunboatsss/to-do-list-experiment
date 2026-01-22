import { useState, useEffect, useCallback } from 'react'
import { ethers } from 'ethers'
import { NETWORK_CONFIG, ANVIL_CHAIN_ID } from '../utils/constants'

export const useMetaMask = () => {
  const [account, setAccount] = useState(null)
  const [provider, setProvider] = useState(null)
  const [isConnected, setIsConnected] = useState(false)
  const [isCorrectNetwork, setIsCorrectNetwork] = useState(false)
  const [error, setError] = useState(null)

  const checkNetwork = useCallback(async (provider) => {
    try {
      const network = await provider.getNetwork()
      const correctChain = network.chainId.toString() === parseInt(ANVIL_CHAIN_ID, 16).toString()
      setIsCorrectNetwork(correctChain)
      return correctChain
    } catch (err) {
      setError('Failed to check network')
      return false
    }
  }, [])

  const switchNetwork = useCallback(async () => {
    if (!window.ethereum) return

    try {
      await window.ethereum.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: ANVIL_CHAIN_ID }],
      })
    } catch (switchError) {
      // This error code indicates that the chain has not been added to MetaMask
      if (switchError.code === 4902) {
        try {
          await window.ethereum.request({
            method: 'wallet_addEthereumChain',
            params: [NETWORK_CONFIG],
          })
        } catch (addError) {
          setError('Failed to add network to MetaMask')
        }
      } else {
        setError('Failed to switch network')
      }
    }
  }, [])

  const connect = useCallback(async () => {
    if (!window.ethereum) {
      setError('MetaMask is not installed')
      return
    }

    try {
      // Request account access
      const accounts = await window.ethereum.request({
        method: 'eth_requestAccounts',
      })

      if (accounts.length === 0) {
        setError('No accounts found')
        return
      }

      // Create provider and signer
      const web3Provider = new ethers.BrowserProvider(window.ethereum)
      const signer = await web3Provider.getSigner()

      setAccount(accounts[0])
      setProvider(web3Provider)
      setIsConnected(true)

      // Check network
      await checkNetwork(web3Provider)
    } catch (err) {
      setError('Failed to connect to MetaMask')
      console.error('Connection error:', err)
    }
  }, [checkNetwork])

  const disconnect = useCallback(() => {
    setAccount(null)
    setProvider(null)
    setIsConnected(false)
    setIsCorrectNetwork(false)
    setError(null)
  }, [])

  // Check for existing connection on mount
  useEffect(() => {
    const checkConnection = async () => {
      if (window.ethereum) {
        try {
          const accounts = await window.ethereum.request({
            method: 'eth_accounts',
          })

          if (accounts.length > 0) {
            const web3Provider = new ethers.BrowserProvider(window.ethereum)
            const signer = await web3Provider.getSigner()
            
            setAccount(accounts[0])
            setProvider(web3Provider)
            setIsConnected(true)
            await checkNetwork(web3Provider)
          }
        } catch (err) {
          console.error('Failed to check existing connection:', err)
        }
      }
    }

    checkConnection()
  }, [checkNetwork])

  // Listen for account and network changes
  useEffect(() => {
    if (window.ethereum) {
      const handleAccountsChanged = (accounts) => {
        if (accounts.length === 0) {
          disconnect()
        } else {
          setAccount(accounts[0])
        }
      }

      const handleChainChanged = () => {
        if (provider) {
          checkNetwork(provider)
        }
      }

      window.ethereum.on('accountsChanged', handleAccountsChanged)
      window.ethereum.on('chainChanged', handleChainChanged)

      return () => {
        window.ethereum.removeListener('accountsChanged', handleAccountsChanged)
        window.ethereum.removeListener('chainChanged', handleChainChanged)
      }
    }
  }, [provider, checkNetwork, disconnect])

  return {
    account,
    provider,
    isConnected,
    isCorrectNetwork,
    error,
    connect,
    disconnect,
    switchNetwork,
  }
}