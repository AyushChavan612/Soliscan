// SPDX-License-Identifier: MIT
pragma solidity ^0.7.0;

/**
 * @title VulnerableToken
 * @notice This contract is INTENTIONALLY VULNERABLE for educational purposes.
 * @dev Uses Solidity 0.7.x which does NOT have built-in overflow protection.
 *      The mint() function can overflow the totalSupply and user balances.
 *      DO NOT deploy this contract on any network.
 */
contract VulnerableToken {
    string public name = "VulnerableToken";
    string public symbol = "VULN";
    uint8 public decimals = 18;

    // VULNERABLE: No SafeMath used — these can overflow in Solidity <0.8.0
    uint256 public totalSupply;
    mapping(address => uint256) public balanceOf;

    event Transfer(address indexed from, address indexed to, uint256 value);
    event Mint(address indexed to, uint256 amount);

    /**
     * @notice Mint new tokens to an address.
     * @dev VULNERABLE: Integer overflow — if totalSupply + amount > 2^256,
     *      it wraps around to 0. No SafeMath protection.
     * @param to The address to mint tokens to
     * @param amount The number of tokens to mint
     */
    function mint(address to, uint256 amount) public {
        // VULNERABLE: overflow bug here — no SafeMath, no checks
        totalSupply += amount;
        balanceOf[to] += amount;

        emit Mint(to, amount);
        emit Transfer(address(0), to, amount);
    }

    /**
     * @notice Transfer tokens to another address.
     * @dev Also vulnerable to underflow on balance subtraction.
     * @param to The recipient address
     * @param amount The number of tokens to transfer
     */
    function transfer(address to, uint256 amount) public {
        // VULNERABLE: underflow bug — if amount > balanceOf[msg.sender],
        // the subtraction wraps to a very large number
        require(balanceOf[msg.sender] >= amount, "Insufficient balance");

        // VULNERABLE: potential overflow on recipient balance
        balanceOf[msg.sender] -= amount;
        balanceOf[to] += amount;

        emit Transfer(msg.sender, to, amount);
    }
}
