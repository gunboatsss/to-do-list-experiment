# ToDoList DApp Frontend

A React-based decentralized task management application that interacts with the ToDoList smart contract on the Ethereum blockchain.

## Features

- **MetaMask Integration**: Connect your MetaMask wallet to interact with the smart contract
- **Task Management**: Add, complete, edit, and delete tasks stored on-chain
- **Owner Permissions**: Only the contract owner can modify tasks
- **Real-time Updates**: Listen to blockchain events for instant UI updates
- **Responsive Design**: Works on desktop and mobile devices

## Prerequisites

- **MetaMask**: Install the MetaMask browser extension
- **Anvil Local Network**: The application is configured to work with a local Anvil node
- **Contract Deployment**: The ToDoList smart contract must be deployed on Anvil

## Getting Started

### 1. Install Dependencies

```bash
npm install
```

### 2. Start Development Server

```bash
npm run dev
```

The application will be available at `http://localhost:3000`.

### 3. Configure MetaMask

1. Open MetaMask and click on the network dropdown
2. Select "Add network" or "Custom RPC"
3. Enter the following details:
   - **Network Name**: Anvil Local
   - **RPC URL**: http://localhost:8545
   - **Chain ID**: 31337
   - **Currency Symbol**: ETH
4. Click "Save"

### 4. Import Account (Optional)

If you're using the default Anvil accounts, you can import the owner account:

1. In MetaMask, click on your account icon
2. Select "Import account"
3. Choose "Private Key"
4. Enter this private key: `0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80`

## Contract Configuration

The application is configured to interact with the ToDoList contract at:
- **Contract Address**: `0x5fbdb2315678afecb367f032d93f642f64180aa3`
- **Network**: Anvil Local (Chain ID: 31337)

If you deploy the contract to a different address, update it in `src/utils/constants.js`.

## Usage

1. **Connect Wallet**: Click "Connect MetaMask" to connect your wallet
2. **Check Network**: Ensure you're connected to the Anvil Local network
3. **Owner Operations**: Only the contract owner can:
   - Add new tasks
   - Mark tasks as complete
   - Edit existing tasks
   - Delete tasks
4. **View Tasks**: Anyone can view the task list once connected

## Smart Contract Integration

The frontend integrates with the following smart contract functions:

### Read Functions
- `taskCount()`: Get total number of tasks
- `getTask(taskId)`: Get specific task details
- `getAllTasks()`: Get all tasks with completion status
- `OWNER()`: Get contract owner address

### Write Functions
- `addTasks(string[])`: Add multiple tasks (owner only)
- `markCompletes(uint256[])`: Mark tasks as complete (owner only)
- `changeTasks(uint256[], string[])`: Edit tasks (owner only)
- `deleteTasks(uint256[])`: Delete tasks (owner only)

### Events
- `TaskAdded(uint256 taskId, string task)`
- `TaskCompleted(uint256 taskId)`
- `TaskChanged(uint256 taskId, string newTask)`
- `TaskDeleted(uint256 taskId)`

## Technology Stack

- **React 18**: UI framework
- **Vite**: Build tool and dev server
- **Ethers.js**: Ethereum library
- **React Query**: Data fetching and caching
- **CSS Modules**: Scoped styling
- **MetaMask**: Wallet connection

## Project Structure

```
src/
├── components/          # React components
│   ├── AddTaskForm.jsx
│   ├── ConnectionStatus.jsx
│   ├── LoadingSpinner.jsx
│   ├── TaskItem.jsx
│   └── TaskList.jsx
├── contexts/           # React contexts
│   └── Web3Context.jsx
├── hooks/             # Custom React hooks
│   ├── useContract.js
│   ├── useMetaMask.js
│   └── useTasks.js
├── styles/            # CSS modules
│   ├── AddTaskForm.module.css
│   ├── App.module.css
│   ├── TaskItem.module.css
│   └── TaskList.module.css
├── utils/             # Utility functions
│   ├── abi.json
│   ├── constants.js
│   └── contract.js
├── App.css
├── App.jsx
├── index.css
└── main.jsx
```

## Scripts

- `npm run dev`: Start development server
- `npm run build`: Build for production
- `npm run preview`: Preview production build
- `npm run lint`: Run ESLint

## Troubleshooting

### MetaMask Connection Issues
- Ensure MetaMask is unlocked
- Check that you're on the correct network (Anvil Local)
- Verify the RPC URL is accessible

### Contract Not Found
- Make sure the contract is deployed on Anvil
- Check the contract address in `constants.js`
- Verify Anvil is running on port 8545

### Transaction Failures
- Ensure you're connected as the contract owner
- Check that you have sufficient ETH for gas
- Verify the network is correct

## Development Notes

- The application uses React Query for efficient data fetching and caching
- Event listeners ensure real-time updates across browser windows
- CSS modules provide scoped styling to prevent conflicts
- Error handling provides user-friendly feedback for failed operations

## License

MIT License - see LICENSE file for details