// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import {ERC1155} from "@openzeppelin/contracts/token/ERC1155/ERC1155.sol";
import {Ownable} from "@openzeppelin/contracts/access/Ownable.sol";
import {Strings} from "@openzeppelin/contracts/utils/Strings.sol";

/// @title Game Character Collection (ERC-1155)
/// @notice Ten distinct character token IDs with batch mint and normal transfers.
contract GameCharacterCollectionERC1155 is ERC1155, Ownable {
    string private _baseTokenURI;
    uint256 public constant MIN_TOKEN_ID = 1;
    uint256 public constant MAX_TOKEN_ID = 10;
    uint256 public constant TOKEN_COUNT = 10;

    error InvalidTokenId();

    constructor(string memory baseURI_) ERC1155("") Ownable(msg.sender) {
        _baseTokenURI = baseURI_;
    }

    /// @notice Update metadata base URI (must end with `/`; files named `1.json` … `10.json`).
    function setBaseURI(string memory baseURI_) external onlyOwner {
        _baseTokenURI = baseURI_;
    }

    /// @inheritdoc ERC1155
    function uri(uint256 tokenId) public view override returns (string memory) {
        if (tokenId < MIN_TOKEN_ID || tokenId > MAX_TOKEN_ID) {
            revert InvalidTokenId();
        }
        return string(abi.encodePacked(_baseTokenURI, Strings.toString(tokenId), ".json"));
    }

    /// @notice Mint one character type to an address.
    function mintCharacter(address to, uint256 id, uint256 amount) external onlyOwner {
        _validateTokenId(id);
        _mint(to, id, amount, "");
    }

    /// @notice Mint one of each character (IDs 1–10) in a single batch transaction.
    function mintAllCharacters(address to) external onlyOwner {
        uint256[] memory ids = new uint256[](TOKEN_COUNT);
        uint256[] memory amounts = new uint256[](TOKEN_COUNT);
        for (uint256 i = 0; i < TOKEN_COUNT; ) {
            ids[i] = i + 1;
            amounts[i] = 1;
            unchecked {
                ++i;
            }
        }
        _mintBatch(to, ids, amounts, "");
    }

    /// @notice Mint arbitrary character IDs and amounts in one transaction.
    function mintCharacterBatch(
        address to,
        uint256[] calldata ids,
        uint256[] calldata amounts
    ) external onlyOwner {
        if (ids.length != amounts.length) {
            revert ERC1155InvalidArrayLength(ids.length, amounts.length);
        }
        for (uint256 i = 0; i < ids.length; ) {
            _validateTokenId(ids[i]);
            unchecked {
                ++i;
            }
        }
        _mintBatch(to, ids, amounts, "");
    }

    function _validateTokenId(uint256 id) internal pure {
        if (id < MIN_TOKEN_ID || id > MAX_TOKEN_ID) {
            revert InvalidTokenId();
        }
    }
}
