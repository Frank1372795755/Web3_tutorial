const { task } = require("hardhat/config")

task("interact-fundme","interact with fundme contract")
    .addParam("addr", "fundme contract address")
    .setAction(async (taskArgs, hre) => {
        const fundMeFactory = await ethers.getContractFactory("FundMe")
        const fundMe = fundMeFactory.attach(taskArgs.addr)
        //init two accounts
        const [firstAccount, secondAccount] = await ethers.getSigners()
        //fund contract with first account
        const fundTx = await fundMe.fund({ value: ethers.parseEther("0.5") }) //这笔交易发送成功,fundTx代表交易本身
        await fundTx.wait() //等待交易成功
        //check balance of contract
        const balanceOfContract = await ethers.provider.getBalance(fundMe.target)
        console.log(`Balance of the contract is ${balanceOfContract}`)
        //fund contract with second account
        const fundTxWithSecondAccount = await fundMe.connect(secondAccount).fund({ value: ethers.parseEther("0.5") }) //这笔交易发送成功,fundTxWithSecondAccount代表交易本身
        await fundTxWithSecondAccount.wait() //等待交易成功
        //check balance of contract again
        const balanceOfContractAfterSecondFund = await ethers.provider.getBalance(fundMe.target)
        console.log(`Balance of the contract is ${balanceOfContractAfterSecondFund}`)
        //check mapping fundersToAccount
        const firstAccountbalanceInFundMe = await fundMe.fundersToAccount(firstAccount.address)
        const secondAccountbalanceInFundMe = await fundMe.fundersToAccount(secondAccount.address)
        console.log(`Balance of first account ${firstAccount.address} is ${firstAccountbalanceInFundMe}`)
        console.log(`Balance of second account ${secondAccount.address} is ${secondAccountbalanceInFundMe}`)
    })

module.exports = {}