const API_URL = 'http://localhost:3000/api';

window.showTab = function(tabId, btnElement) {
    document.querySelectorAll('.tab-content').forEach(el => el.style.display = 'none');
    document.querySelectorAll('.tab-btn').forEach(el => el.classList.remove('active'));
    document.getElementById(tabId).style.display = 'block';
    if(btnElement) btnElement.classList.add('active');
};

document.getElementById('addCertForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const resultDiv = document.getElementById('addResult');
    resultDiv.innerHTML = '⏳ Mining Block...';
    resultDiv.style.color = '#f39c12';

    const payload = {
        studentName: document.getElementById('studentName').value,
        course: document.getElementById('course').value,
        year: document.getElementById('year').value,
        enableMining: document.getElementById('toggleMining').checked,
        enableSignatureVerification: document.getElementById('toggleSignature').checked
    };

    try {
        const res = await fetch(`${API_URL}/addCertificate`, {
            method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload)
        });
        const data = await res.json();
        if (res.ok) {
            resultDiv.innerHTML = `✅ ${data.message}<br><br><strong>Display ID:</strong> <code>${data.displayId}</code>`;
            resultDiv.style.color = 'green';
            document.getElementById('addCertForm').reset();
        } else {
            resultDiv.innerHTML = `❌ Error: ${data.error}`;
            resultDiv.style.color = 'red';
        }
    } catch (err) {
        resultDiv.innerHTML = '❌ Failed to connect to server';
        resultDiv.style.color = 'red';
    }
});

document.getElementById('viewChainBtn').addEventListener('click', async () => {
    const container = document.getElementById('chainCards');
    container.innerHTML = 'Loading...';
    try {
        const res = await fetch(`${API_URL}/chain`);
        const chain = await res.json();
        
        let chainBrokenAt = -1;
        for (let i = 1; i < chain.length; i++) {
            if (chain[i].previousHash !== chain[i - 1].hash) {
                chainBrokenAt = i; break;
            }
        }
        
        container.innerHTML = chain.map((b, i) => {
            let statusBadge = '';
            let borderStyle = 'border-left-color: #2ecc71;';
            
            if (i > 0 && chainBrokenAt !== -1 && i >= chainBrokenAt) {
                statusBadge = '<span style="color:white; background:#e74c3c; padding:2px 6px; border-radius:4px; font-size:12px; margin-left: 10px; vertical-align: middle;">Invalid</span>';
                borderStyle = 'border-left-color: #e74c3c; background-color: #fff5f5;';
            }

            return `
            <div class="block-card ${i === 0 ? 'genesis' : ''}" style="${borderStyle}">
                <h3 style="margin-top:0">Block #${b.index} ${i === 0 ? '(Genesis)' : statusBadge}</h3>
                <p><strong>Hash:</strong> ${b.hash.substring(0,15)}...</p>
                <p><strong>Prev:</strong> ${b.previousHash.substring(0,15)}...</p>
                ${b.data && b.data.displayId ? `
                    <hr>
                    <p><strong>Display ID:</strong> ${b.data.displayId}</p>
                    <p><strong>Student:</strong> ${b.data.studentName}</p>
                    <p><strong>Course:</strong> ${b.data.course}</p>
                    <p><strong>Issuer:</strong> ${b.data.issuer}</p>
                ` : `<p><strong>Data:</strong> ${JSON.stringify(b.data)}</p>`}
            </div>`
        }).join('');
    } catch (err) { container.innerHTML = '❌ Error connecting to server'; }
});

document.getElementById('validateChainBtn').addEventListener('click', async () => {
    const resultDiv = document.getElementById('chainValidationResult');
    resultDiv.innerText = 'Checking...';
    resultDiv.style.color = '#f39c12';
    try {
        const res = await fetch(`${API_URL}/validate`);
        const data = await res.json();
        resultDiv.innerText = data.message;
        resultDiv.style.color = data.valid ? 'green' : 'red';
    } catch (err) { 
        resultDiv.innerText = 'Error validating chain'; 
        resultDiv.style.color = 'red';
    }
});

document.getElementById('repairChainBtn').addEventListener('click', async () => {
    const resultDiv = document.getElementById('tamperResult');
    resultDiv.innerText = '⚙️ Re-mining in progress... (This might take a moment)';
    resultDiv.style.color = '#8e44ad';
    try {
        const res = await fetch(`${API_URL}/repair`);
        const data = await res.json();
        resultDiv.innerText = `✅ ${data.message}`;
        resultDiv.style.color = 'green';
    } catch (err) { 
        resultDiv.innerText = '❌ Error repairing chain';
        resultDiv.style.color = 'red';
    }
});

document.getElementById('verifyForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const resultDiv = document.getElementById('verifyResult');
    const detailsDiv = document.getElementById('verifyDetails');
    detailsDiv.style.display = 'none';

    try {
        const res = await fetch(`${API_URL}/verify`, {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ displayId: document.getElementById('vDisplayId').value })
        });
        const data = await res.json();
        
        if (res.ok && data.result === 'Valid') {
            resultDiv.innerText = `📜 Result: Valid Certificate`;
            resultDiv.style.color = 'green';
            detailsDiv.style.display = 'block';
            detailsDiv.innerHTML = `
                <p><strong>ID:</strong> ${data.certificate.displayId}</p>
                <p><strong>Student:</strong> ${data.certificate.studentName}</p>
                <p><strong>Course:</strong> ${data.certificate.course}</p>
                <p><strong>Year:</strong> ${data.certificate.year}</p>
                <p><strong>Issuer:</strong> ${data.certificate.issuer}</p>
            `;
        } else {
            resultDiv.innerText = `🚨 Error: ${data.result}`;
            resultDiv.style.color = 'red';
        }
    } catch (err) { resultDiv.innerText = 'Error verifying'; }
});

document.getElementById('tamperForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const resultDiv = document.getElementById('tamperResult');
    resultDiv.innerText = '⏳ Tampering...';
    resultDiv.style.color = '#f39c12';

    try {
        const res = await fetch(`${API_URL}/tamper`, {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                index: parseInt(document.getElementById('tIndex').value),
                studentName: document.getElementById('tStudentName').value
            })
        });
        const data = await res.json();
        resultDiv.innerHTML = `<strong>Blockchain Compromised ❌</strong><br>Reason: ${data.signatureError || "Hashes don't match"}`;
        resultDiv.style.color = 'red';
    } catch (err) { resultDiv.innerText = 'Error tampering chain'; }
});

document.getElementById('viewPerfBtn').addEventListener('click', async () => {
    try {
        const res = await fetch(`${API_URL}/performance`);
        const data = await res.json();
        
        let blockHistory = (data.miningTimes || []).map(mt => `<li>Block #${mt.index} mined in ${mt.timeMs}ms</li>`).join('');

        document.getElementById('perfData').innerHTML = `
            <div class="details-box">
                <p>⏱️ Total Mining Time: <strong>${data.miningTimeTotal} ms</strong></p>
                <p>🧱 Total Blocks Added: <strong>${data.blocksAdded}</strong></p>
                <p>⚡ Average Time / Block: <strong>${data.blocksAdded > 0 ? (data.miningTimeTotal / data.blocksAdded).toFixed(2) : 0} ms</strong></p>
                ${blockHistory ? `<hr><p><strong>Block History:</strong></p><ul>${blockHistory}</ul>` : ''}
            </div>
        `;
    } catch (err) { document.getElementById('perfData').innerText = 'Error loading metrics'; }
});
