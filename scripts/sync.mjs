import { readFileSync, writeFileSync, mkdirSync, rmSync, existsSync, copyFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname, resolve, join, extname } from 'node:path';
const root = resolve(import.meta.dirname, '..');
const subjects = JSON.parse(readFileSync(join(root, 'config/subjects.json'), 'utf8'));
const reuse = process.argv.includes('--reuse');
const git = (dir, args) => execFileSync('git', ['-C', dir, ...args], {encoding:'utf8', maxBuffer: 16 * 1024 * 1024});
const slug = s => s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'') || 'documento';
const docs = [], sources = [];
const materialRoot = join(root, 'public/materials');
rmSync(materialRoot, {recursive:true,force:true});
mkdirSync(materialRoot,{recursive:true});
for (const subject of subjects) {
  if (!/^[a-z0-9-]+$/.test(subject.id) || !/^[\w.-]+\/[\w.-]+$/.test(subject.repository)) throw new Error('Invalid subject config');
  const dir = join(root,'.sources',subject.repository.split('/')[1]);
  mkdirSync(dirname(dir),{recursive:true});
  if (!existsSync(join(dir,'.git'))) {
    execFileSync('git',['clone','--depth','1','--branch',subject.branch,'https://github.com/'+subject.repository+'.git',dir],{stdio:'inherit'});
  } else if (!reuse) {
    git(dir,['fetch','--depth','1','origin',subject.branch]);
    git(dir,['reset','--hard','FETCH_HEAD']); // only build-owned source cache
  }
  const commit = git(dir,['rev-parse','HEAD']).trim();
  const date = git(dir,['show','-s','--format=%cI','HEAD']).trim();
  const files = git(dir,['ls-files','-z']).split('\0').filter(Boolean);
  const tracked = new Set(files);
  const known = new Map(subject.pages.map((entry,i)=>[entry[0],{entry,order:i}]));
  for (const [file] of subject.pages) if(!tracked.has(file))throw Error(subject.repository+' missing expected material: '+file);
  const included = p => p==='README.md'||subject.includes.some(prefix=>p.startsWith(prefix));
  const used = new Set();
  for (const file of files.filter(p=>included(p)&&p.toLowerCase().endsWith('.md'))) {
    const md = readFileSync(join(dir,file),'utf8');
    const k = known.get(file);
    const derived = file.replace(/\.md$/i,'').split('/').map(slug).join('/');
    const [,suffix,title,legacy,group] = k?.entry || [file,'notas/'+derived,md.match(/^#\s+(.+)$/m)?.[1]||file,'',subject.groups.find(g=>file.startsWith(g.prefix))?.id||'extra'];
    const route = subject.id+(suffix?'/'+suffix:'');
    if (used.has(route)) throw Error('Duplicate route '+route);used.add(route);
    const editable = subject.id==='controle'&&tracked.has('obsidian/'+file) ? 'obsidian/'+file : null;
    docs.push({subject:subject.id, file, title, group, route, legacy, order:k?.order??1000, md, editable});
  }
  for (const file of files.filter(p => included(p) && /\.(?:svg|png|jpe?g|gif|webp|pdf)$/i.test(p))) {
    const dest=join(materialRoot,subject.id,file);
    mkdirSync(dirname(dest),{recursive:true});copyFileSync(join(dir,file),dest);
  }
  sources.push({...subject, pages:undefined, commit,date,files});
  console.log(subject.repository,commit.slice(0,8),docs.filter(d=>d.subject===subject.id).length,'documents');
}
docs.sort((a,b)=>subjects.findIndex(s=>s.id===a.subject)-subjects.findIndex(s=>s.id===b.subject)||a.order-b.order||a.title.localeCompare(b.title,'pt-BR'));
mkdirSync(join(root,'src/generated'),{recursive:true});
writeFileSync(join(root,'src/generated/catalog.json'),JSON.stringify({sources,docs}));
console.log('Total:',docs.length,'documents');
