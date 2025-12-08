
async function testDebugApi() {
    console.log("--- Testing Debug API ---");
    try {
        const response = await fetch('http://localhost:3001/api/debug/view');
        console.log("Status:", response.status);
        const data = await response.json();
        console.log("Data Keys:", Object.keys(data));
        console.log("Total Count:", data.totalCount);
    } catch (err) {
        console.error("API Failed:", err);
    }
}

testDebugApi();
