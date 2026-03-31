const crypto = require('crypto');
const EC = require('elliptic').ec;
const ec = new EC('secp256k1');

class Crypto {
  static generateKeyPair() {
    const key = ec.genKeyPair();
    return {
      publicKey: key.getPublic('hex'),
      privateKey: key.getPrivate('hex')
    };
  }

  static signData(privateKeyHex, data) {
    const key = ec.keyFromPrivate(privateKeyHex, 'hex');
    const dataHash = crypto.createHash('sha256').update(data).digest('hex');
    const signature = key.sign(dataHash);
    return signature.toDER('hex');
  }

  static verifySignature(publicKeyHex, data, signature) {
    if (!publicKeyHex || !signature) return false;
    try {
        const key = ec.keyFromPublic(publicKeyHex, 'hex');
        const dataHash = crypto.createHash('sha256').update(data).digest('hex');
        return key.verify(dataHash, signature);
    } catch(err) {
        return false;
    }
  }

  static calculateHash(data) {
    return crypto.createHash('sha256').update(data).digest('hex');
  }
}

module.exports = Crypto;
