const http = require('http');

http.get('http://localhost:3000/admin', (res) => {
    let data = '';
    res.on('data', (chunk) => { data += chunk; });
    res.on('end', () => {
        console.log('Page Title:', data.match(/<title>(.*?)<\/title>/)?.[1]);
        console.log('Script tag:', data.match(/<script type="module" src="(.*?)"><\/script>/)?.[1]);
        console.log('Status code:', res.statusCode);
    });
}).on('error', (err) => {
    console.log('Error: ' + err.message);
});
