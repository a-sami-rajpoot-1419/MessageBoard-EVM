// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

contract BlockBoard {
    string public lastMessage;
    uint256 public messageCount;

    event MessagePosted(address indexed sender, string message, uint256 count);

    function postMessage(string calldata message) external {
        require(bytes(message).length <= 140, "Message too long");

        lastMessage = message;
        unchecked {
            messageCount += 1;
        }

        emit MessagePosted(msg.sender, message, messageCount);
    }
}
