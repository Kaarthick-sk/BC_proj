const Crypto = require('./crypto');

class Certificate {
  constructor(studentName, course, year, issuer, signature = '', publicKey = '', certId = '', displayId = '') {
    this.studentName = studentName;
    this.course = course;
    this.year = year;
    this.issuer = issuer;
    this.signature = signature;
    this.publicKey = publicKey;
    this.certId = certId; 
    this.displayId = displayId;
  }

  getCertData() {
    return {
      studentName: this.studentName,
      course: this.course,
      year: this.year,
      issuer: this.issuer
    };
  }

  toString() {
    return JSON.stringify(this.getCertData());
  }

  generateIds() {
    this.certId = Crypto.calculateHash(this.toString());
    this.displayId = "CERT-" + this.certId.substring(0, 6).toUpperCase();
  }

  signCertificate(privateKeyHex, publicKeyHex) {
    this.publicKey = publicKeyHex;
    this.generateIds();
    this.signature = Crypto.signData(privateKeyHex, this.toString());
  }

  isValid(enableSignatureVerification = true) {
    if (!enableSignatureVerification) return true;
    if (!this.signature || this.signature.length === 0) {
      return false;
    }
    return Crypto.verifySignature(this.publicKey, this.toString(), this.signature);
  }
}

module.exports = Certificate;
