// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title VulnerableVault
 * @notice This contract is INTENTIONALLY VULNERABLE for educational purposes.
 * @dev Contains an unprotected selfdestruct function that allows ANYONE
 *      to destroy the contract and steal all its funds.
 *      DO NOT deploy this contract on any network.
 */
contract VulnerableVault {
    address public owner;
    string public vaultName;

    mapping(address => uint256) public deposits;

    event Deposited(address indexed user, uint256 amount);
    event Withdrawn(address indexed user, uint256 amount);

    constructor(string memory _name) {
        owner = msg.sender;
        vaultName = _name;
    }

    /**
     * @notice Deposit ETH into the vault.
     */
    function deposit() public payable {
        require(msg.value > 0, "Must deposit something");
        deposits[msg.sender] += msg.value;
        emit Deposited(msg.sender, msg.value);
    }

    /**
     * @notice Withdraw deposited ETH.
     */
    function withdraw(uint256 amount) public {
        require(deposits[msg.sender] >= amount, "Insufficient deposits");
        deposits[msg.sender] -= amount;

        (bool success, ) = msg.sender.call{value: amount}("");
        require(success, "Transfer failed");

        emit Withdrawn(msg.sender, amount);
    }

    /**
     * @notice Destroy the contract and send remaining ETH to caller.
     * @dev VULNERABLE: No access control — anyone can call this function!
     *      Missing onlyOwner modifier. An attacker can destroy the contract
     *      and steal ALL deposited ETH from all users.
     */
    // VULNERABLE: no onlyOwner modifier — anyone can destroy the contract
    function destroyContract() public {
        // Should be: require(msg.sender == owner, "Not owner");
        selfdestruct(payable(msg.sender));
    }

    /**
     * @notice Get the vault's total ETH balance.
     */
    function getVaultBalance() public view returns (uint256) {
        return address(this).balance;
    }
}
