import raw from '../generated/catalog.json';
export interface Group {id:string;title:string;prefix:string}
export interface Source {
  id:string; short:string;title:string;repository:string;branch:string;description:string;color:string;icon:string;
  groups:Group[];commit:string;date:string;files:string[];
}
export interface Doc {
  subject:string;file:string;title:string;group:string;route:string;legacy:string;order:number;md:string;editable:string|null;
}
export const sources = raw.sources as Source[];
export const docs = raw.docs as Doc[];
export const base = import.meta.env.BASE_URL.replace(/\/$/, '') + '/';
export const href = (route='') => base + (route ? route.replace(/^\/|\/$/g,'')+'/' : '');
export const sourceFor = (id:string) => sources.find(s=>s.id===id)!;
export const docsFor = (id:string) => docs.filter(d=>d.subject===id);
export const originalURL = (doc:Doc,file=doc.file) => {
  const source=sourceFor(doc.subject);
  return 'https://github.com/'+source.repository+'/blob/'+source.commit+'/'+file.split('/').map(encodeURIComponent).join('/');
};
