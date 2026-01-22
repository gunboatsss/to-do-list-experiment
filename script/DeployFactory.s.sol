// SPDX-License-Identifier: MIT
pragma solidity ^0.8.18;

import "forge-std/Script.sol";
import "../src/ToDoListFactory.sol";

contract ToDoListFactoryScript is Script {
    function run() external {
        vm.startBroadcast();

        // Deploy the ToDoListFactory contract
        ToDoListFactory toDoListFactory = new ToDoListFactory();

        console.log("ToDoListFactory deployed at:", address(toDoListFactory));
        console.log("Chain ID:", block.chainid);
        console.log("Deployer:", msg.sender);

        vm.stopBroadcast();
    }
}