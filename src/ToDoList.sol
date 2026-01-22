// SPDX-License-Identifier: SEE LICENSE IN LICENSE
pragma solidity 0.8.33;

contract ToDoList {
    address public immutable OWNER;

    uint256 public taskCount;
    mapping(uint256 => string) public tasks;
    mapping(uint256 => bool) public completed;

    constructor(address _owner) {
        OWNER = _owner;
    }

    event TaskAdded(uint256 taskId, string task);
    event TaskCompleted(uint256 taskId);
    event TaskChanged(uint256 taskId, string newTask);

    function addTasks(string[] calldata _tasks) external {
        require(msg.sender == OWNER, "Only owner can add tasks");
        for (uint256 i = 0; i < _tasks.length; i++) {
            tasks[taskCount] = _tasks[i];
            completed[taskCount] = false;
            emit TaskAdded(taskCount, _tasks[i]);
            taskCount++;
        }
    }

    function markCompletes(uint256[] calldata _taskIds) external {
        require(msg.sender == OWNER, "Only owner can mark tasks complete");
        for (uint256 i = 0; i < _taskIds.length; i++) {
            uint256 taskId = _taskIds[i];
            require(taskId < taskCount, "Invalid task ID");
            completed[taskId] = true;
            emit TaskCompleted(taskId);
        }
    }

    function changeTasks(uint256[] calldata _taskIds, string[] calldata _newTasks) external {
        require(msg.sender == OWNER, "Only owner can change tasks");
        require(_taskIds.length == _newTasks.length, "Mismatched input lengths");
        for (uint256 i = 0; i < _taskIds.length; i++) {
            uint256 taskId = _taskIds[i];
            require(taskId < taskCount, "Invalid task ID");
            tasks[taskId] = _newTasks[i];
            emit TaskChanged(taskId, _newTasks[i]);
        }
    }

    function deleteTasks(uint256[] calldata _taskIds) external {
        require(msg.sender == OWNER, "Only owner can delete tasks");
        for (uint256 i = 0; i < _taskIds.length; i++) {
            uint256 taskId = _taskIds[i];
            require(taskId < taskCount, "Invalid task ID");
            delete tasks[taskId];
            completed[taskId] = false;
            emit TaskChanged(taskId, "");
        }
    }

    function getTask(uint256 _taskId) external view returns (string memory, bool) {
        require(_taskId < taskCount, "Invalid task ID");
        return (tasks[_taskId], completed[_taskId]);
    }

    function getAllTasks() external view returns (string[] memory, bool[] memory) {
        string[] memory allTasks = new string[](taskCount);
        bool[] memory allCompleted = new bool[](taskCount);

        for (uint256 i = 0; i < taskCount; i++) {
            allTasks[i] = tasks[i];
            allCompleted[i] = completed[i];
        }

        return (allTasks, allCompleted);
    }
}
