// SPDX-License-Identifier: MIT
pragma solidity ^0.8.12;

/*
 * Interface for the ERC-4337 Account Abstraction
 */

interface IAccount {
    function validateUserOp(
        UserOperation calldata userOp,
        bytes32 userOpHash,
        uint256 missingAccountFunds
    ) external returns (uint256 validationData);
}

struct UserOperation {
    address sender;
    uint256 nonce;
    bytes initCode;
    bytes callData;
    uint256 callGasLimit;
    uint256 verificationGasLimit;
    uint256 preVerificationGas;
    uint256 maxFeePerGas;
    uint256 maxPriorityFeePerGas;
    address paymaster;
    bytes paymasterData;
    bytes signature;
}

/*
 * Simple ERC-4337 Account Contract
 * This is a minimal smart account implementation
 */
contract SimpleAccount is IAccount {
    address public owner;
    uint256 public nonce;

    // ERC-4337 entry point interface
    IEntryPoint public immutable entryPoint;

    event AccountCreated(address indexed owner, address indexed account);
    event OwnerChanged(address indexed oldOwner, address indexed newOwner);
    event Executed(address indexed target, uint256 value, bytes data);

    modifier onlyEntryPoint() {
        require(msg.sender == address(entryPoint), "Only entry point");
        _;
    }

    modifier onlyOwner() {
        require(msg.sender == owner, "Only owner");
        _;
    }

    constructor(address _owner, IEntryPoint _entryPoint) {
        owner = _owner;
        entryPoint = _entryPoint;
        emit AccountCreated(_owner, address(this));
    }

    // Receive ETH
    receive() external payable {}

    /**
     * @dev Validate a UserOperation from the EntryPoint
     * @param userOp The user operation to validate
     * @param userOpHash The hash of the user operation
     * @param missingAccountFunds The missing funds in the account
     * @return validationData The validation data (0 = valid, 1 = invalid)
     */
    function validateUserOp(
        UserOperation calldata userOp,
        bytes32 userOpHash,
        uint256 missingAccountFunds
    ) external override onlyEntryPoint returns (uint256 validationData) {
        // Verify signature
        _validateSignature(userOp, userOpHash);

        // Pay missing funds if needed
        if (missingAccountFunds != 0) {
            payable(address(entryPoint)).transfer(missingAccountFunds);
        }

        return 0; // Valid
    }

    /**
     * @dev Execute a call from this account
     * @param target The target address
     * @param value The value to send
     * @param data The call data
     */
    function execute(
        address target,
        uint256 value,
        bytes calldata data
    ) external onlyEntryPoint {
        (bool success, bytes memory result) = target.call{value: value}(data);
        if (!success) {
            assembly {
                revert(add(result, 32), mload(result))
            }
        }
        emit Executed(target, value, data);
    }

    /**
     * @dev Execute multiple calls from this account
     * @param targets The target addresses
     * @param values The values to send
     * @param calldatas The call data for each target
     */
    function executeBatch(
        address[] calldata targets,
        uint256[] calldata values,
        bytes[] calldata calldatas
    ) external onlyEntryPoint {
        require(targets.length == values.length && targets.length == calldatas.length, "Length mismatch");

        for (uint256 i = 0; i < targets.length; i++) {
            (bool success, bytes memory result) = targets[i].call{value: values[i]}(calldatas[i]);
            if (!success) {
                assembly {
                    revert(add(result, 32), mload(result))
                }
            }
            emit Executed(targets[i], values[i], calldatas[i]);
        }
    }

    /**
     * @dev Change the owner of this account
     * @param newOwner The new owner address
     */
    function changeOwner(address newOwner) external onlyOwner {
        address oldOwner = owner;
        owner = newOwner;
        emit OwnerChanged(oldOwner, newOwner);
    }

    /**
     * @dev Get the account's nonce
     * @return The current nonce
     */
    function getNonce() public view returns (uint256) {
        return nonce;
    }

    /**
     * @dev Increment the nonce
     */
    function incrementNonce() external onlyEntryPoint {
        nonce++;
    }

    /**
     * @dev Validate the signature of a UserOperation
     * @param userOp The user operation
     * @param userOpHash The hash of the user operation
     */
    function _validateSignature(
        UserOperation calldata userOp,
        bytes32 userOpHash
    ) internal view {
        bytes32 ethSignedHash = keccak256(
            abi.encodePacked("\x19Ethereum Signed Message:\n32", userOpHash)
        );

        address signer = _recoverSigner(ethSignedHash, userOp.signature);
        require(signer == owner, "Invalid signature");
    }

    /**
     * @dev Recover the signer from a signature
     * @param hash The signed hash
     * @param signature The signature
     * @return The signer address
     */
    function _recoverSigner(
        bytes32 hash,
        bytes memory signature
    ) internal pure returns (address) {
        require(signature.length == 65, "Invalid signature length");

        bytes32 r;
        bytes32 s;
        uint8 v;

        assembly {
            r := mload(add(signature, 32))
            s := mload(add(signature, 64))
            v := byte(0, mload(add(signature, 96)))
        }

        if (v < 27) {
            v += 27;
        }

        require(v == 27 || v == 28, "Invalid v value");

        return ecrecover(hash, v, r, s);
    }
}

/**
 * @dev Minimal EntryPoint interface for testing
 */
interface IEntryPoint {
    function handleOps(UserOperation[] calldata ops, address payable beneficiary) external;
}
