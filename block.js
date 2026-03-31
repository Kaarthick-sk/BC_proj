const Crypto = require('./crypto');

class Block {
  constructor(index, timestamp, data, previousHash = '') {
    this.index = index;
    this.timestamp = timestamp;
    this.data = data;
    this.previousHash = previousHash;
    this.nonce = 0;
    this.hash = this.calculateHash();
  }

  calculateHash() {
    const payload = this.index + this.timestamp + JSON.stringify(this.data) + this.previousHash + this.nonce;
    return Crypto.calculateHash(payload);
  }

  mineBlock(difficulty, enableMining = true) {
    this.nonce = 0; // Always reset nonce when mining
    this.hash = this.calculateHash();
    if (!enableMining) return;
    
    const target = Array(difficulty + 1).join('0');
    while (this.hash.substring(0, difficulty) !== target) {
      this.nonce++;
      this.hash = this.calculateHash();
    }
  }
}

module.exports = Block;
