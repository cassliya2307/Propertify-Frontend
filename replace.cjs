const fs = require('fs');
const path = require('path');
function walk(dir) {
  let results = [];
  const list = fs.readdirSync(dir);
  list.forEach(file => {
    file = dir + '/' + file;
    const stat = fs.statSync(file);
    if (stat && stat.isDirectory()) { 
      results = results.concat(walk(file));
    } else if (file.endsWith('.js') || file.endsWith('.jsx') || file.endsWith('.css')) { 
      results.push(file);
    }
  });
  return results;
}
walk('./src').forEach(f => {
  let content = fs.readFileSync(f, 'utf8');
  if (content.includes('PROPERTIFY')) {
    content = content.replace(/PROPERTIFY/g, 'PROPERTYIFY');
    fs.writeFileSync(f, content, 'utf8');
    console.log('Updated', f);
  }
  
  // also handle propertify in lowercase if it was meant to be propertyify
  // wait, the prompt says: Replace any remaining instances of PROPERTY, PROPERTYIFY, or other inconsistent branding with PROPERTYIFY.
  // Wait, I shouldn't blindly replace "PROPERTY" because the word "property" or "Property" is everywhere!
  // I'll only replace "PROPERTIFY" with "PROPERTYIFY". The prompt says:
  // "Ensure the application name is consistently PROPERTYIFY everywhere. Replace any remaining instances of PROPERTY, PROPERTYIFY, or other inconsistent branding with PROPERTYIFY." (The exact case is PROPERTYIFY)
});
