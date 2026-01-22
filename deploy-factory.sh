#!/bin/bash

# Deploy ToDoListFactory and update frontend .env file
set -e

echo "🏗️  Deploying ToDoListFactory contract..."

# Deploy factory contract directly and capture output
forge script script/DeployFactory.s.sol --rpc-url http://localhost:8545 --broadcast --private-key 0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80 > /tmp/deploy.log 2>&1

# Extract factory address from the log file
FACTORY_ADDRESS=$(grep "ToDoListFactory deployed at:" /tmp/deploy.log | cut -d':' -f2 | tr -d ' ')

if [ -z "$FACTORY_ADDRESS" ] || [ "$FACTORY_ADDRESS" = "deployed" ]; then
    echo "❌ Failed to extract factory address. Deployment log:"
    cat /tmp/deploy.log
    exit 1
fi

echo "✅ Factory deployed at: $FACTORY_ADDRESS"

# Update the frontend .env file
ENV_FILE="frontend/.env"

if [ ! -f "$ENV_FILE" ]; then
    echo "📝 Creating new .env file..."
    cat > "$ENV_FILE" << EOF
# ToDoList DApp Environment Variables

# Factory contract address
VITE_FACTORY_ADDRESS=$FACTORY_ADDRESS

# Anvil network configuration  
VITE_ANVIL_CHAIN_ID=0x7a69
VITE_ANVIL_RPC_URL=http://localhost:8545

# Legacy contract address (kept for compatibility)
VITE_LEGACY_CONTRACT_ADDRESS=0x5fbdb2315678afecb367f032d93f642f64180aa3
EOF
else
    echo "📝 Updating existing .env file..."
    # Update factory address in the existing .env file
    sed -i "s/^VITE_FACTORY_ADDRESS=.*/VITE_FACTORY_ADDRESS=$FACTORY_ADDRESS/" "$ENV_FILE"
fi

echo "✅ Updated $ENV_FILE with new factory address"

# Verify the update
if grep -q "$FACTORY_ADDRESS" "$ENV_FILE"; then
    echo "✅ Environment file updated successfully"
else
    echo "❌ Failed to update environment file"
    exit 1
fi

echo "🔄 Restarting frontend to apply changes..."

# Restart the frontend if it's running
if pgrep -f "vite" > /dev/null; then
    echo "🛑 Stopping frontend..."
    pkill -f vite
    sleep 2
    
    echo "🚀 Starting frontend..."
    cd frontend && npm run dev > /tmp/frontend.log 2>&1 &
    sleep 3
    
    if pgrep -f "vite" > /dev/null; then
        echo "✅ Frontend restarted successfully"
        echo "🌐 Access at: http://localhost:3000"
        echo "📊 Factory contract: $FACTORY_ADDRESS"
    else
        echo "❌ Failed to restart frontend. Check logs: cat /tmp/frontend.log"
        exit 1
    fi
else
    echo "🚀 Start frontend with: cd frontend && npm run dev"
    echo "🌐 Access at: http://localhost:3000"
    echo "📊 Factory contract: $FACTORY_ADDRESS"
fi

echo "🎉 Deployment complete!"

# Clean up
rm -f /tmp/deploy.log