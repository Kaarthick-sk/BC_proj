const express = require('express');
const cors = require('cors');
const path = require('path');
const Blockchain = require('./blockchain');
const Block = require('./block');
const Certificate = require('./transaction');
const Crypto = require('./crypto');

const app = express();
app.use(express.json());
app.use(cors());
app.use(express.static(path.join(__dirname, 'public')));

// Initialize blockchain
const certCoin = new Blockchain();
const issuerKeys = Crypto.generateKeyPair();

app.post('/api/addCertificate', (req, res) => {
    const { studentName, course, year, enableMining, enableSignatureVerification } = req.body;
    
    if (!studentName || !course || !year) {
        return res.status(400).json({ error: 'Missing required fields' });
    }

    const cert = new Certificate(studentName, course, year, "Central University");
    cert.signCertificate(issuerKeys.privateKey, issuerKeys.publicKey);

    // Prevent duplicates by checking displayId
    for (let i = 1; i < certCoin.chain.length; i++) {
        if (certCoin.chain[i].data.displayId === cert.displayId) {
            return res.status(400).json({ error: 'Certificate already exists in the blockchain' });
        }
    }

    const newBlock = new Block(certCoin.chain.length, Date.now(), cert);
    const added = certCoin.addBlock(newBlock, enableMining !== false, enableSignatureVerification !== false);

    if (added) {
        res.json({ message: 'Certificate mined successfully', block: newBlock, displayId: cert.displayId });
    } else {
        res.status(400).json({ error: 'Certificate rejected: Invalid digital signature' });
    }
});

app.get('/api/chain', (req, res) => {
    res.json(certCoin.chain);
});

app.post('/api/verify', (req, res) => {
    const { displayId } = req.body;
    
    if (!displayId) return res.status(400).json({ result: 'Missing displayId' });

    let foundBlock = null;

    for (let i = 1; i < certCoin.chain.length; i++) {
        if (certCoin.chain[i].data && certCoin.chain[i].data.displayId === displayId) {
            foundBlock = certCoin.chain[i];
            break;
        }
    }

    if (foundBlock) {
        const certObj = new Certificate(foundBlock.data.studentName, foundBlock.data.course, foundBlock.data.year, foundBlock.data.issuer, foundBlock.data.signature, foundBlock.data.publicKey, foundBlock.data.certId, foundBlock.data.displayId);
        
        // Ensure signature is robust and chain is intact
        const isSignatureValid = certObj.isValid();
        const chainValid = certCoin.isChainValid();

        if (isSignatureValid && chainValid) {
            res.json({ result: 'Valid', certificate: foundBlock.data });
        } else {
            res.json({ result: 'Invalid (Tampered or Bad Signature)' });
        }
    } else {
        res.status(404).json({ result: 'Certificate not found in Blockchain' });
    }
});

app.post('/api/tamper', (req, res) => {
    const { index, studentName } = req.body;
    const targetIndex = index || 1;
    
    if (targetIndex >= certCoin.chain.length || targetIndex <= 0) {
        return res.status(400).json({ error: 'Block index out of bounds or cannot tamper Genesis' });
    }

    const originalData = certCoin.chain[targetIndex].data;

    const tamperedData = {
        studentName: studentName || "Tampered Hacker",
        course: originalData.course,
        year: originalData.year,
        issuer: originalData.issuer,
        signature: "invalid_signature", // Invalidate signature
        publicKey: originalData.publicKey,
        certId: originalData.certId,
        displayId: originalData.displayId
    };

    certCoin.tamperChain(targetIndex, tamperedData);
    const isValid = certCoin.isChainValid();
    
    res.json({ 
        message: isValid ? "Blockchain is Valid" : "Blockchain is Compromised", 
        signatureError: "Signature Invalid",
        chainValid: isValid 
    });
});

app.get('/api/validate', (req, res) => {
    const isValid = certCoin.isChainValid();
    res.json({ valid: isValid, message: isValid ? "Blockchain is Valid" : "Blockchain is Compromised" });
});

app.get('/api/repair', (req, res) => {
    certCoin.repairChain();
    res.json({ message: "Blockchain repaired successfully", chainValid: true });
});

app.get('/api/performance', (req, res) => {
    res.json(certCoin.metrics);
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`🚀 Blockchain Server running on http://localhost:${PORT}`);
});
