//SPDX-License-Identifier: MIT
pragma solidity ^0.8.16;
import {AggregatorV3Interface} from "@chainlink/contracts/src/v0.8/shared/interfaces/AggregatorV3Interface.sol";
//1.创建一个收款函数
//2.记录投资人并且查看
//3.在锁定期内，达到目标值，生产商可以提款。
//4.在锁定期内，没有达到目标值，投资人在锁定期以后退款

contract FundMe{
    mapping(address => uint256) public fundersToAccount;
    uint256 constant MINIMUM_VALUE = 100*10**18;//USD
    uint256 constant TARGET = 1000*10**18;//USD
    AggregatorV3Interface internal dataFeed;
    address owner;
    uint256 deploymentTimestamp;
    uint256 lockTime;
    address erc20Addr;
    bool public getFundSuccess;
    constructor(uint _lockTime){
        dataFeed = AggregatorV3Interface(0x694AA1769357215DE4FAC081bf1f309aDC325306);
        owner = msg.sender;
        deploymentTimestamp = block.timestamp;
        lockTime = _lockTime;
    }
    function fund() external payable{
        require(converEthToUsd(msg.value) >= MINIMUM_VALUE,"send more eth");
        require(block.timestamp < (deploymentTimestamp + lockTime),"window is closed");
        fundersToAccount[msg.sender] = msg.value;
    }
    function getChainlinkDataFeedLatestAnswer() public view returns (int) {
        // prettier-ignore
        (
            /* uint80 roundId */,
            int256 answer,
            /*uint256 startedAt*/,
            /*uint256 updatedAt*/,
            /*uint80 answeredInRound*/
        ) = dataFeed.latestRoundData();
        return answer;
    }
    function converEthToUsd(uint ethAmount) internal view returns(uint256){
        uint256 ethPrice = uint256(getChainlinkDataFeedLatestAnswer());
        return ethAmount * ethPrice / 10 ** 8;
    }
    function getfund() external windowClosed onlyOwner{
        require(converEthToUsd(address(this).balance) >= TARGET,"TARGET is not reached");
        //transfer:transfer ETH and revert if tx failed
        //payable(msg.sender).transfer(address(this).balance);

        //send:transfer ETH and return false if failed
        //bool success = payable(msg.sender );
        //require(success,"tx failed");

        (bool success, ) = payable(msg.sender).call{value : address(this).balance}("");
        require(success,"transfer tx failed");
        fundersToAccount[msg.sender] = 0;
        getFundSuccess = true;// flag
    }
    function setFunderToAmount(address funder,uint256 amountToUpdate) external{
        require(msg.sender == erc20Addr,"you do not have permission to call this function");
        fundersToAccount[funder] = amountToUpdate;
    }
    function setErc20Addr(address _erc20Addr) public onlyOwner{
        erc20Addr = _erc20Addr;
    }
    function refund() external windowClosed{
        require(converEthToUsd(address(this).balance) < TARGET,"TARGET is not reached");
        require(fundersToAccount[msg.sender] != 0,"there is not fund for you");
        (bool success,) = payable(msg.sender).call{value : fundersToAccount[msg.sender]}("");
        require(success,"transfer tx failed");
        fundersToAccount[msg.sender] = 0;
    }
    function transferOwnerShip(address newOwner) public onlyOwner{
        owner = newOwner;
    }
    modifier windowClosed(){
        require(block.timestamp >= (deploymentTimestamp + lockTime),"window is closed");
        _;
    }
    modifier onlyOwner(){
        require(msg.sender == owner,"this function can only be called by owner");
        _;
    }
}