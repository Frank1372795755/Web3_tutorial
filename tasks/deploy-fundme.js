const { task } = require("hardhat/config")

task("deploy-fundme","deploy and verify fundme contract").setAction(async (taskArgs, hre) => {
    //create factory 创建一个合约工厂用来部署合约
    const fundMeFactory = await ethers.getContractFactory("FundMe")     //括号内是合约的名字
    //await关键字作用是必须等待异步操作完成才可以执行下一步，有await出现的函数必须用async修饰意为异步函数
    console.log("contract deploying")
    //console.log()打印关键信息到终端，方便查看执行结果

    //deploy contract from factory 通过factory部署合约
    const fundMe = await fundMeFactory.deploy(300) //deploy中需传入FundMe.sol中的入参_lockTime锁定时间
    //部署合约的交易发送成功
    await fundMe.waitForDeployment()                                    //等待合约入块
    console.log("contract has been deployed successfully,contract address is" + fundMe.target)

    //verify fundme
    if (hre.network.config.chainId == 11155111 && process.env.ETHERSCAN_API_KEY) {
        console.log("waiting for 5 confirmations")
        await fundMe.deploymentTransaction().wait(5)//等待当前合约部署交易被区块链网络确认，且至少获得5个区块的确认后再继续执行后续代码
        await verifyFundMe(fundMe.target, [300])
    } else {
        console.log("verification skipped..")
    }
})

async function verifyFundMe(fundMeAddr, args){
    await hre.run("verify:verify", {
        address: fundMeAddr,
        constructorArguments: args,
      });
}

module.exports = {}