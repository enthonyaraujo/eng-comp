import { marked } from 'marked';
import {readFileSync} from 'node:fs';
import {join} from 'node:path';
import sanitizeHtml from 'sanitize-html';
import { load } from 'cheerio';
import katex from 'katex';
import {createHighlighterCoreSync} from 'shiki/core';
import {createJavaScriptRegexEngine} from 'shiki/engine/javascript';
import githubLight from 'shiki/themes/github-light.mjs';
import githubDark from 'shiki/themes/github-dark.mjs';
import langC from 'shiki/langs/c.mjs';
import langCpp from 'shiki/langs/cpp.mjs';
import langJava from 'shiki/langs/java.mjs';
import langMatlab from 'shiki/langs/matlab.mjs';
import langBash from 'shiki/langs/bash.mjs';
import langPython from 'shiki/langs/python.mjs';
import langJson from 'shiki/langs/json.mjs';
import langRust from 'shiki/langs/rust.mjs';
import {docs,sources,sourceFor,href,base,type Doc} from './catalog';
// Realce de sintaxe feito no build, com duas paletas alternadas pelo tema do portal.
const highlighter=createHighlighterCoreSync({themes:[githubLight,githubDark],langs:[langC,langCpp,langJava,langMatlab,langBash,langPython,langJson,langRust],engine:createJavaScriptRegexEngine()});
const known=new Set(highlighter.getLoadedLanguages());
const aliases:Record<string,string>={sh:'bash',shell:'bash',zsh:'bash','c++':'cpp',py:'python',m:'matlab'};
const enc = (p:string) => p.split('/').map(encodeURIComponent).join('/');
const esc = (s:string) => String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!));
const normal = (s:string) => s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase();
const slug = (s:string) => normal(s).replace(/[^\w\s-]/g,'').trim().replace(/\s+/g,'-') || 'secao';
marked.use({gfm:true,extensions:[
  {name:'displayMath',level:'block',start(src){const n=src.indexOf('$$');return n<0?undefined:n},
   tokenizer(src){const m=src.match(/^\$\$\s*\n?([\s\S]+?)\n?\s*\$\$(?:\n|$)/);if(m)return {type:'displayMath',raw:m[0],text:m[1].trim()}},
   renderer(t){return '<div class="math-display" data-tex="'+esc(t.text)+'"></div>\n'}},
  {name:'inlineMath',level:'inline',start(src){const n=src.indexOf('$');return n<0?undefined:n},
   tokenizer(src){const q=src.match(/^\$`([^\n]*?)`\$/);if(q)return {type:'inlineMath',raw:q[0],text:q[1]};const m=src.match(/^\$(?![\s$`])((?:\\.|[^$\n\\])+?)\$(?!\$)/);if(m)return {type:'inlineMath',raw:m[0],text:m[1]}},
   renderer(t){return '<span class="math-inline" data-tex="'+esc(t.text)+'"></span>'}},
  {name:'wikiLink',level:'inline',start(src){const n=src.indexOf('[[');return n<0?undefined:n},
   tokenizer(src){const m=src.match(/^\[\[([^\]\n]+)\]\]/);if(m){const [target,...label]=m[1].split('|');return {type:'wikiLink',raw:m[0],target,label:label.join('|')||target}}},
   renderer(t){return '<a href="#" data-wiki="'+esc(t.target)+'">'+esc(t.label)+'</a>'}}
]});
const assetExt=/\.(?:pdf|svg|png|jpe?g|gif|webp)$/i;
const sourceRoot='https://repository.invalid/';
const localTarget=(raw:string,file:string)=>{
  try{
    const u=new URL(raw,sourceRoot+enc(file));
    if(u.origin!=='https://repository.invalid')return null;
    return {path:decodeURIComponent(u.pathname.slice(1)).replace(/\/$/,''),anchor:decodeURIComponent(u.hash.slice(1)),directory:u.pathname.endsWith('/')};
  }catch{return null}
};
const docFor=(subject:string,path:string)=>docs.find(d=>d.subject===subject&&(d.file===path||d.file===path+'/README.md'||(!path&&d.file==='README.md')));
export function renderMarkdown(doc:Doc){
  const source=sourceFor(doc.subject);
  const warnings:string[]=[];
  const html=sanitizeHtml(marked.parse(doc.md,{async:false}) as string,{
    allowedTags:[...sanitizeHtml.defaults.allowedTags,'img','details','summary','del','s','kbd','sup','sub','figure','figcaption'],
    allowedAttributes:{a:['href','title','data-wiki'],img:['src','alt','title','width','height'],p:['align'],div:['class','data-tex'],span:['class','data-tex'],code:['class'],ol:['start'],td:['colspan','rowspan','align'],th:['colspan','rowspan','align'],details:['open']},
    allowedSchemes:['http','https','mailto'],allowProtocolRelative:false,
  });
  const $=load(html,{},false);
  const github=(path:string,dir=false,anchor='')=>'https://github.com/'+source.repository+'/'+(dir?'tree':'blob')+'/'+source.commit+'/'+enc(path)+(anchor?'#'+encodeURIComponent(anchor):'');
  $('a[href]').each((_,el)=>{
    const a=$(el), raw=a.attr('href')||'', wiki=a.attr('data-wiki');
    if(wiki){
      const [target,anchor]=wiki.split('#');
      const matches=docs.filter(d=>d.subject===doc.subject&&[d.file,d.file.split('/').at(-1)!].some(f=>normal(f.replace(/\.md$/i,''))===normal(target.replace(/\.md$/i,''))));
      if(!target)a.attr('href',anchor?'#'+slug(anchor):href(doc.route));
      else if(matches.length===1)a.attr('href',href(matches[0].route)+(anchor?'#'+slug(anchor):''));
      else{warnings.push('Unresolved wiki '+wiki);a.removeAttr('href').addClass('unavailable-link')}
      return;
    }
    if(raw.startsWith('#')){a.attr('href','#'+slug(decodeURIComponent(raw.slice(1))));return;}
    if(raw.startsWith('https://enthonyaraujo.github.io/')){
      const url=new URL(raw);
      // Preserve references to the old project Pages path after the repository rename.
      if(/^\/study-portal(?:\/|$)/.test(url.pathname)){
        a.attr('href',base+url.pathname.replace(/^\/study-portal\/?/,'')+url.search+url.hash);return;
      }
      const legacySource=sources.find(s=>url.pathname.split('/')[1]===s.repository.split('/')[1]);
      if(legacySource){const [key,anchor]=url.hash.slice(1).split('/');const target=docs.find(d=>d.subject===legacySource.id&&d.legacy===(key||'inicio'));a.attr('href',href(target?.route||legacySource.id)+(anchor?'#'+encodeURIComponent(decodeURIComponent(anchor)):''));return;}
    }
    const target=localTarget(raw,doc.file);if(!target)return;
    const {path,anchor}=target, linked=docFor(doc.subject,path);
    if(linked)a.attr('href',href(linked.route)+(anchor?'#'+slug(anchor):''));
    else if(assetExt.test(path)&&source.files.includes(path))a.attr('href',base+'materials/'+source.id+'/'+enc(path));
    else {
      const dir=target.directory||source.files.some(f=>f.startsWith(path+'/'));
      if(!source.files.includes(path)&&!dir)warnings.push('Missing link '+doc.file+' -> '+path);
      a.attr('href',github(path,dir,anchor));
    }
  });
  $('img[src]').each((_,el)=>{
    const a=$(el),raw=a.attr('src')||'',target=localTarget(raw,doc.file);
    if(target){if(!source.files.includes(target.path))warnings.push('Missing image '+target.path);else a.attr('src',base+'materials/'+doc.subject+'/'+enc(target.path));}
    a.attr('loading','lazy').attr('decoding','async');
    const m=(a.attr('alt')||'').match(/^(.*)\|(\d+)$/);if(m)a.attr('alt',m[1].trim()).attr('width',String(Math.min(1600,Number(m[2]))));
    if(raw.endsWith('.svg')){
      a.addClass('tikz-image');
      // Reserve intrinsic aspect ratio for local SVG diagrams without changing their source.
      if(target&&source.files.includes(target.path)){
        const svg=readFileSync(join(process.cwd(),'public/materials',doc.subject,target.path),'utf8');
        const ratio=svg.match(/viewBox=["']\s*[-\d.e+]+[ ,]+[-\d.e+]+[ ,]+([\d.e+-]+)[ ,]+([\d.e+-]+)\s*["']/i);
        if(ratio){const w=Number(ratio[1]),h=Number(ratio[2]);const width=Number(a.attr('width'))||Math.min(1000, Math.ceil(w));if(w>0&&h>0&&width>0){a.attr('width',String(width));if(!a.attr('height'))a.attr('height',String(Math.ceil(width*h/w)));}}
      }
    }
    if(a.parent().attr('align')==='center'||raw.endsWith('.svg'))a.parent().addClass('figure-center');
  });
  $('pre > code.language-math').each((_,el)=>$(el).parent().replaceWith('<div class="math-display" data-tex="'+esc($(el).text().trim())+'"></div>'));
  const toc:{id:string;label:string;level:number}[]=[];const used=new Map<string,number>();
  if(!$('h1').length)$.root().prepend('<h1>'+esc(doc.title)+'</h1>');
  $('h1,h2,h3,h4,h5,h6').each((_,el)=>{
    const node=$(el), clone=node.clone();clone.find('[data-tex]').each((_,m)=>$(m).replaceWith(esc($(m).attr('data-tex')||'')));
    const label=clone.text().trim(), k=slug(label),n=used.get(k)||0;used.set(k,n+1);const id=n?k+'-'+n:k;node.attr('id',id);
    const level=Number(el.tagName.slice(1));if(level>=2&&level<=4)toc.push({id,label,level});
  });
  let math=0, diagrams=0;
  $('[data-tex]').each((_,el)=>{
    const a=$(el),tex=a.attr('data-tex')||'';
    try{a.html(katex.renderToString(tex,{displayMode:a.hasClass('math-display'),throwOnError:true,trust:false,strict:(code)=>code==='unicodeTextInMathMode'?'ignore':'warn'})).removeAttr('data-tex').attr('data-pagefind-ignore','all');math++;}
    catch(e){throw Error(doc.file+' invalid math: '+tex+'\n'+String(e))}
  });
  $('pre').each((_,el)=>{
    const pre=$(el),c=pre.find('code');if(!c.length)return;
    if(c.hasClass('language-mermaid')){pre.replaceWith('<figure class="diagram" data-mermaid="'+esc(c.text())+'"><pre>'+esc(c.text())+'</pre></figure>');diagrams++;return;}
    const lang=(c.attr('class')||'').match(/language-([\w+#-]+)/)?.[1]?.toLowerCase()||'';
    const resolved=aliases[lang]||lang;
    if(known.has(resolved)){
      const colored=load(highlighter.codeToHtml(c.text().replace(/\n$/,''),{lang:resolved,themes:{light:'github-light',dark:'github-dark'},defaultColor:false}),{},false);
      pre.addClass('shiki');c.html(colored('code').html()||'');
    }
    pre.wrap('<div class="code-wrap"></div>');
    pre.before('<button class="copy-code" type="button" aria-live="polite" data-pagefind-ignore>Copiar</button>');
    if(c.text().length>10000)pre.addClass('long-code');
  });
  $('table').each((_,el)=>$(el).wrap('<div class="table-wrap" tabindex="0" role="region" aria-label="Tabela de dados"></div>'));
  if(warnings.length)throw Error(doc.file+': '+warnings.join('\n'));
  return {html:$.html(),toc,math,diagrams};
}
