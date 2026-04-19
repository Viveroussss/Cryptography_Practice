// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "./MyTokenV1.sol";

/// @notice V2 implementation: same storage layout as V1; adds {version}.
contract MyTokenV2 is MyTokenV1 {
    function version() public pure returns (string memory) {
        return "V2";
    }
}
