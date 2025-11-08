// import ethers.js                       1.引入ethers.js包为了调用一些部署合约的接口
// create main function                   2.创建一个函数，通过ethers.js包去获取合约，再对合约进行部署
// excute main function                   3.执行上面这个函数

const { ethers } = require("hardhat")   //从hardhat模块里引入ethers

async function main(){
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
    if(hre.network.config.chainId == 11155111 && process.env.ETHERSCAN_API_KEY){
        console.log("waiting for 5 confirmations")
        await fundMe.deploymentTransaction().wait(5)//等待当前合约部署交易被区块链网络确认，且至少获得5个区块的确认后再继续执行后续代码
        await verifyFundMe(fundMe.target,[300])
    }else{
        console.log("verification skipped..")
    }  

    //init two accounts
    const [firstAccount,secondAccount] = await ethers.getSigners()
    //fund contract with first account
    const fundTx = await fundMe.fund({value: ethers.parseEther("0.5")}) //这笔交易发送成功,fundTx代表交易本身
    await fundTx.wait() //等待交易成功
    //check balance of contract
    const balanceOfContract = await ethers.provider.getBalance(fundMe.target)
    console.log(`Balance of the contract is ${balanceOfContract}`)
    //fund contract with second account
    const fundTxWithSecondAccount = await fundMe.connect(secondAccount).fund({value: ethers.parseEther("0.5")}) //这笔交易发送成功,fundTxWithSecondAccount代表交易本身
    await fundTxWithSecondAccount.wait() //等待交易成功
    //check balance of contract again
    const balanceOfContractAfterSecondFund = await ethers.provider.getBalance(fundMe.target)
    console.log(`Balance of the contract is ${balanceOfContractAfterSecondFund}`)
    //check mapping fundersToAccount
    const firstAccountbalanceInFundMe = await fundMe.fundersToAccount(firstAccount.address)
    const secondAccountbalanceInFundMe = await fundMe.fundersToAccount(secondAccount.address)
    console.log(`Balance of first account ${firstAccount.address} is ${firstAccountbalanceInFundMe}`)
    console.log(`Balance of second account ${secondAccount.address} is ${secondAccountbalanceInFundMe}`)
}
async function verifyFundMe(fundMeAddr, args){
    await hre.run("verify:verify", {
        address: fundMeAddr,
        constructorArguments: args,
      });
}

main().then().catch((error) => {
    console.error(error)
    process.exit(1)
})