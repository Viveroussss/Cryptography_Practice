// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import {ERC721} from "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import {ERC721URIStorage} from "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import {Ownable} from "@openzeppelin/contracts/access/Ownable.sol";
import {IERC721} from "@openzeppelin/contracts/token/ERC721/IERC721.sol";

/// @title Soulbound Student Visit Card (ERC-721)
/// @notice One unique visit card per student; non-transferable after mint.
contract SoulboundVisitCardERC721 is ERC721, ERC721URIStorage, Ownable {
    uint256 private _nextTokenId;

    error SoulboundTransferNotAllowed();
    error ApprovalsDisabled();

    constructor() ERC721("Student Visit Card", "SVC") Ownable(msg.sender) {}

    /// @notice Mint a soulbound visit card to a student wallet (owner only).
    /// @param student Recipient wallet address.
    /// @param uri_ IPFS or HTTPS metadata URI (e.g. ipfs://.../1.json).
    function mintVisitCard(address student, string calldata uri_) external onlyOwner returns (uint256 tokenId) {
        tokenId = _nextTokenId;
        unchecked {
            _nextTokenId++;
        }
        _safeMint(student, tokenId);
        _setTokenURI(tokenId, uri_);
    }

    /// @inheritdoc IERC721
    function approve(address, uint256) public pure override(ERC721, IERC721) {
        revert ApprovalsDisabled();
    }

    /// @inheritdoc IERC721
    function setApprovalForAll(address, bool) public pure override(ERC721, IERC721) {
        revert ApprovalsDisabled();
    }

    /// @dev Block transfers after mint; allow mint (from zero) only.
    function _update(
        address to,
        uint256 tokenId,
        address auth
    ) internal override returns (address) {
        address from = _ownerOf(tokenId);
        if (from != address(0) && to != address(0)) {
            revert SoulboundTransferNotAllowed();
        }
        return super._update(to, tokenId, auth);
    }

    function tokenURI(uint256 tokenId) public view override(ERC721, ERC721URIStorage) returns (string memory) {
        return super.tokenURI(tokenId);
    }

    function supportsInterface(bytes4 interfaceId) public view override(ERC721, ERC721URIStorage) returns (bool) {
        return super.supportsInterface(interfaceId);
    }
}
