const fs = require('fs');
const path = require('path');
const servicesDir = path.join('C:\\Users\\DELL\\OneDrive\\Desktop\\mpva-frontend\\src\\services');
const files = fs.readdirSync(servicesDir).filter(f => f.endsWith('.js'));

files.forEach(file => {
  if (file === 'httpClient.js' || file === 'mockDb.js' || file === 'index.js') return;

  const filepath = path.join(servicesDir, file);
  let content = fs.readFileSync(filepath, 'utf8');

  if (file === 'apiClient.js') {
    content = content.replace(/('(GET|POST|PUT|PATCH|DELETE)\s+)(\/.*?)'/g, (match, prefix, method, p) => {
      if (!p.startsWith('/api/v1')) {
        return `${prefix}/api/v1${p}'`;
      }
      return match;
    });
  } else {
    // We match apiClient.method('/something')
    content = content.replace(/(apiClient\.(get|post|put|patch|delete)\()(['"`])(\/.*?)\3/g, (match, prefix, method, quote, p) => {
      if (!p.startsWith('/api/v1')) {
        return `${prefix}${quote}/api/v1${p}${quote}`;
      }
      return match;
    });
  }

  fs.writeFileSync(filepath, content);
});
console.log('Prefixes added.');
