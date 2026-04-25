// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title VulnerableBank
 * @notice This contract is INTENTIONALLY VULNERABLE for educational purposes.
 * @dev Contains a classic reentrancy vulnerability in the withdraw() function.
 *      DO NOT deploy this contract on any network.
 */
contract VulnerableBank {
    mapping(address => uint256) public balances;

    event Deposit(address indexed user, uint256 amount);
    event Withdrawal(address indexed user, uint256 amount);

    /**
     * @notice Deposit ETH into the bank.
     */
    function deposit() public payable {
        require(msg.value > 0, "Deposit must be greater than 0");
        balances[msg.sender] += msg.value;
        emit Deposit(msg.sender, msg.value);
    }

    /**
     * @notice Withdraw all deposited ETH.
     * @dev VULNERABLE: This function sends ETH before updating the balance,
     *      violating the Checks-Effects-Interactions pattern.
     *      An attacker can re-enter this function via a fallback/receive
     *      function to drain all funds.
     */
    function withdraw() public {
        uint256 amount = balances[msg.sender];
        require(amount > 0, "Insufficient balance");

        // VULNERABLE: reentrancy bug here — external call before state update
        (bool success, ) = msg.sender.call{value: amount}("");
        require(success, "Transfer failed");

        // State update happens AFTER the external call (too late!)
        balances[msg.sender] = 0;

        emit Withdrawal(msg.sender, amount);
    }

    /**
     * @notice Get the total balance held by the contract.
     */
    function getContractBalance() public view returns (uint256) {
        return address(this).balance;
    }
}
