// SPDX-License-Identifier: MIT
pragma solidity ^0.8.12;

import "./SimpleAccount.sol";

/**
 * @dev Factory contract for creating SimpleAccount instances
 */
contract SimpleAccountFactory {
    IEntryPoint public immutable entryPoint;

    mapping(address => address) public accountToOwner;
    mapping(address => address) public ownerToAccount;

    event AccountCreated(address indexed account, address indexed owner);

    constructor(IEntryPoint _entryPoint) {
        entryPoint = _entryPoint;
    }

    /**
     * @dev Create a new account for an owner
     * @param owner The owner address
     * @return The address of the newly created account
     */
    function createAccount(address owner) external returns (address) {
        // Check if account already exists
        address existingAccount = ownerToAccount[owner];
        if (existingAccount != address(0)) {
            return existingAccount;
        }

        // Create new account
        address account = address(new SimpleAccount(owner, entryPoint));

        accountToOwner[account] = owner;
        ownerToAccount[owner] = account;

        emit AccountCreated(account, owner);

        return account;
    }

    /**
     * @dev Get the address of an account for an owner
     * @param owner The owner address
     * @return The address of the account (or address(0) if not exists)
     */
    function getAccount(address owner) external view returns (address) {
        return ownerToAccount[owner];
    }

    /**
     * @dev Predict the address of an account before creation
     * @param owner The owner address
     * @return The predicted address
     */
    function getAddress(address owner) external view returns (address) {
        bytes32 salt = keccak256(abi.encodePacked(owner));

        bytes memory bytecode = type(SimpleAccount).creationCode;
        bytes memory initCode = abi.encodePacked(bytecode, abi.encode(owner, entryPoint));

        bytes32 hash = keccak256(
            abi.encodePacked(
                bytes1(0xff),
                address(this),
                salt,
                keccak256(initCode)
            )
        );

        return address(uint160(uint256(hash)));
    }
}
