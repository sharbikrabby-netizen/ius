
const apiKey = "AIzaSyArCroIZmrLdiGfOVwDtN8TQFi10SBywSE";
const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`;

async function check() {
    try {
        const resp = await fetch(url);
        const data = await resp.json();
        console.log(JSON.stringify(data, null, 2));
    } catch (e) {
        console.error(e);
    }
}

check();
