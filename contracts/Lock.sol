// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

contract Lock {
    uint256 public unlockTime;
    address public owner;

    constructor(uint256 _unlockTime) payable {
        require(_unlockTime > block.timestamp, "Unlock time should be in future");
        unlockTime = _unlockTime;
        owner = msg.sender;
    }

    function withdraw() public {
        require(msg.sender == owner, "Not owner");
        require(block.timestamp >= unlockTime, "Locked");
        payable(msg.sender).transfer(address(this).balance);
    }
}
