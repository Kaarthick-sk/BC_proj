const Block = require('./block');
const Certificate = require('./transaction');
const Crypto = require('./crypto');

class Blockchain {
  constructor() {
    this.chain = [this.createGenesisBlock()];
    this.difficulty = 3;
    this.metrics = {
      miningTimeTotal: 0,
      blocksAdded: 0,
      miningTimes: []
    };
  }

  createGenesisBlock() {
    return new Block(0, Date.now(), 'Genesis Block', '0');
  }

  getLatestBlock() {
    return this.chain[this.chain.length - 1];
  }

  addBlock(newBlock, enableMining = true, enableSignatureVerification = true) {
    if (newBlock.data && newBlock.data.studentName) {
        const certData = newBlock.data;
        const cert = new Certificate(certData.studentName, certData.course, certData.year, certData.issuer, certData.signature, certData.publicKey, certData.certId, certData.displayId);
        if (enableSignatureVerification && !cert.isValid()) {
          console.log(`Rejecting block: Invalid digital signature`);
          return false;
        }
    }

    newBlock.previousHash = this.getLatestBlock().hash;
    
    const startTime = Date.now();
    newBlock.mineBlock(this.difficulty, enableMining);
    const endTime = Date.now();
    const timeTaken = endTime - startTime;
    
    this.metrics.miningTimeTotal += timeTaken;
    this.metrics.blocksAdded++;
    this.metrics.miningTimes.push({ index: newBlock.index, timeMs: timeTaken });
    
    this.chain.push(newBlock);
    return true;
  }

  isChainValid() {
    for (let i = 1; i < this.chain.length; i++) {
        const currentBlock = this.chain[i];
        const previousBlock = this.chain[i - 1];

        // Ensure hash is consistent using the block's own calculateHash method
        const computedHash = currentBlock.calculateHash();
        if (currentBlock.hash !== computedHash) {
            return false;
        }

        if (currentBlock.previousHash !== previousBlock.hash) {
            return false;
        }
    }
    return true;
  }
  
  tamperChain(index, newData) {
    if (index > 0 && index < this.chain.length) {
      this.chain[index].data = newData;
      return true;
    }
    return false;
  }

  repairChain() {
    for (let i = 1; i < this.chain.length; i++) {
        const currentBlock = this.chain[i];
        const previousBlock = this.chain[i - 1];

        currentBlock.previousHash = previousBlock.hash;
        // mineBlock will recalculate hash securely and find valid nonce
        currentBlock.mineBlock(this.difficulty, true);
    }
    return true;
  }
}

module.exports = Blockchain;
