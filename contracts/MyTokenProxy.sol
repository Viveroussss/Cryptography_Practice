// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/proxy/ERC1967/ERC1967Proxy.sol";

/// @notice ERC-1967 proxy that delegates all calls to the implementation (UUPS pattern).
/// @dev Deployment: pass the MyTokenV1 implementation address and encoded `initialize(initialSupply)` calldata.
contract MyTokenProxy is ERC1967Proxy {
    constructor(address implementation, bytes memory _data) ERC1967Proxy(implementation, _data) {}
}
