import { readdirSync, statSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
function walk(dir,acc=[]){for(const e of readdirSync(dir)){const f=join(dir,e);if(statSync(f).isDirectory())walk(f,acc);else if(/\.(tsx|ts)$/.test(e))acc.push(f)}return acc}
const files=walk('components');
const sources=[...walk('app'),...walk('components'),...walk('server'),...walk('lib')];
const contents=sources.map(f=>({f,t:readFileSync(f,'utf8').replace(/\\/g,'/')}));
const inv=files.map(f=>{const rel=f.replace(/\\/g,'/');const mod=rel.replace(/\.(tsx|ts)$/,'');const refs=contents.filter(c=>c.f!==rel&&c.t.includes(`@/${mod}`)).map(c=>c.f);return {file:rel,importedBy:refs.length,importers:refs.slice(0,8),isUi:rel.startsWith('components/ui/'),isError:rel.startsWith('components/errors/')}});
writeFileSync('artifacts/audits/full-system-audit-2026-12-03/inventories/components.json',JSON.stringify({generatedAt:new Date().toISOString(),total:inv.length,unused:inv.filter(x=>x.importedBy===0).map(x=>x.file),uiUnused:inv.filter(x=>x.importedBy===0&&x.isUi).map(x=>x.file),components:inv},null,2));
console.log('components',inv.length,'unused',inv.filter(x=>x.importedBy===0).length); console.log('unused list',inv.filter(x=>x.importedBy===0).map(x=>x.file));
