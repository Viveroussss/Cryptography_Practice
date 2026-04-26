// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

contract TestTarget {
    uint256 public number;

    function setNumber(uint256 _number) external payable {
        number = _number;
    }

    function willRevert() external pure {
        revert("reverted");
    }
}
