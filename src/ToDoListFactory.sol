// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

import "./ToDoList.sol";

contract ToDoListFactory {
    ToDoList[] public toDoLists;
    mapping(address => ToDoList[]) public ownerToDoLists;

    event ToDoListCreated(address indexed owner, address toDoListAddress);

    function createToDoList() public {
        ToDoList newToDoList = new ToDoList(msg.sender);
        toDoLists.push(newToDoList);
        ownerToDoLists[msg.sender].push(newToDoList);
        emit ToDoListCreated(msg.sender, address(newToDoList));
    }

    function getToDoLists() public view returns (ToDoList[] memory) {
        return toDoLists;
    }

    function getToDoListsByOwner(address owner) public view returns (ToDoList[] memory) {
        return ownerToDoLists[owner];
    }
}