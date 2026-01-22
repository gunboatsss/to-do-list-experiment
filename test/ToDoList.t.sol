// SPDX-License-Identifier: UNLICENSED
pragma solidity ^0.8.13;

import {Test} from "forge-std/Test.sol";
import {ToDoList} from "../src/ToDoList.sol";

contract ToDoListTest is Test {
    ToDoList public toDoList;
    address owner = address(uint160(uint256(keccak256("owner"))));

    function setUp() public {
        toDoList = new ToDoList(owner);
    }

    function test_addTasks() public {
        vm.prank(owner);
        string[] memory tasksToAdd = new string[](2);
        tasksToAdd[0] = "Task 1";
        tasksToAdd[1] = "Task 2";
        toDoList.addTasks(tasksToAdd);

        assertEq(toDoList.taskCount(), 2);
        assertEq(toDoList.tasks(0), "Task 1");
        assertEq(toDoList.tasks(1), "Task 2");
    }

    function test_markCompletes() public {
        vm.startPrank(owner);
        string[] memory tasksToAdd = new string[](2);
        tasksToAdd[0] = "Task 1";
        tasksToAdd[1] = "Task 2";
        toDoList.addTasks(tasksToAdd);

        uint256[] memory taskIdsToComplete = new uint256[](1);
        taskIdsToComplete[0] = 0;
        toDoList.markCompletes(taskIdsToComplete);

        assertTrue(toDoList.completed(0));
        assertFalse(toDoList.completed(1));
    }

    function test_changeTasks() public {
        vm.startPrank(owner);
        string[] memory tasksToAdd = new string[](2);
        tasksToAdd[0] = "Task 1";
        tasksToAdd[1] = "Task 2";
        toDoList.addTasks(tasksToAdd);

        uint256[] memory taskIds = new uint256[](1);
        taskIds[0] = 0;
        string[] memory newTasks = new string[](1);
        newTasks[0] = "Updated Task 1";
        toDoList.changeTasks(taskIds, newTasks);

        assertEq(toDoList.tasks(0), "Updated Task 1");
        assertEq(toDoList.tasks(1), "Task 2");
    }

    function test_deleteTasks() public {
        vm.startPrank(owner);
        string[] memory tasksToAdd = new string[](2);
        tasksToAdd[0] = "Task 1";
        tasksToAdd[1] = "Task 2";
        toDoList.addTasks(tasksToAdd);

        uint256[] memory taskIdsToDelete = new uint256[](1);
        taskIdsToDelete[0] = 0;
        toDoList.deleteTasks(taskIdsToDelete);

        assertEq(toDoList.tasks(0), "");
        assertFalse(toDoList.completed(0));
        assertEq(toDoList.tasks(1), "Task 2");
    }

    function test_getTask() public {
        vm.startPrank(owner);
        string[] memory tasksToAdd = new string[](2);
        tasksToAdd[0] = "Task 1";
        tasksToAdd[1] = "Task 2";
        toDoList.addTasks(tasksToAdd);

        (string memory taskText, bool isCompleted) = toDoList.getTask(0);
        assertEq(taskText, "Task 1");
        assertFalse(isCompleted);
    }

    function test_getAllTasks() public {
        vm.startPrank(owner);
        string[] memory tasksToAdd = new string[](3);
        tasksToAdd[0] = "Task 1";
        tasksToAdd[1] = "Task 2";
        tasksToAdd[2] = "Task 3";
        toDoList.addTasks(tasksToAdd);

        (string[] memory allTasks, bool[] memory allCompleted) = toDoList.getAllTasks();
        assertEq(allTasks.length, 3);
        assertEq(allCompleted.length, 3);
        assertEq(allTasks[0], "Task 1");
        assertEq(allTasks[1], "Task 2");
        assertEq(allTasks[2], "Task 3");
        assertFalse(allCompleted[0]);
        assertFalse(allCompleted[1]);
        assertFalse(allCompleted[2]);
    }

    function test_onlyOwnerCanAddTasks() public {
        address nonOwner = address(0x123);
        vm.prank(nonOwner);
        string[] memory tasksToAdd = new string[](1);
        tasksToAdd[0] = "Task 1";
        vm.expectRevert("Only owner can add tasks");
        toDoList.addTasks(tasksToAdd);
    }
}
