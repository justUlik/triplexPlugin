function fixture(){
  let sequence=0;
  const nodes=new Map(),imports=[];
  const font={family:'Inter',style:'Regular'};
  class Node{
    constructor(type,name){this.id='n'+(++sequence);this.type=type;this.name=name||type;this.children=[];this.x=0;this.y=0;this.width=300;this.height=48;this.visible=true;this.removed=false;if(type==='TEXT'){this.characters='';this.fontName=font;this.height=24;}nodes.set(this.id,this);}
    appendChild(n){if(n.parent)n.parent.children.splice(n.parent.children.indexOf(n),1);n.parent=this;this.children.push(n);}
    resize(w,h){if(!Number.isFinite(w)||!Number.isFinite(h)||w<=0||h<=0)throw new Error('Bad resize');this.width=w;this.height=h;}
    remove(){if(this.removed)return;for(const c of [...this.children])c.remove();if(this.parent)this.parent.children.splice(this.parent.children.indexOf(this),1);this.parent=null;this.removed=true;}
    detachInstance(){const n=new Node('FRAME',this.name);for(const c of [...this.children])n.appendChild(c);if(this.parent)this.parent.appendChild(n);this.remove();return n;}
  }
  const page=new Node('PAGE','Test'),source=new Node('FRAME','Original');source.resize(800,708);page.appendChild(source);page.selection=[source];
  const library=new Map(['Island','TextField','StatusTracker','Button','Title','Text','Caption'].map(type=>{
    const c=new Node('COMPONENT',type);c.key=type+'-key';c.createInstance=()=>{const n=new Node('INSTANCE',type);n.mainComponent=c;if(['Title','Text','Caption'].includes(type)){const slot=new Node('TEXT',type==='Title'?'Title':'Label');slot.characters=type==='Title'?'Title':'Label';n.appendChild(slot);}page.appendChild(n);return n;};return[c.key,c];
  }));
  const api={currentPage:page,getNodeById:id=>{const n=nodes.get(id);return n&&!n.removed?n:null;},
    getLibraryListAsync:async()=>[{key:'lib',name:'Components',subscribed:true}],
    getLibraryByKeyAsync:async()=>({componentList:[...library.values()].map(c=>({key:c.key,name:c.name,type:'COMPONENT'}))}),
    importComponentByKeyAsync:async key=>{imports.push(key);return library.get(key);},
    listAvailableFontsAsync:async()=>[{fontName:font}],loadFontAsync:async()=>{},
    createFrame:()=>{const n=new Node('FRAME');page.appendChild(n);return n;},
    createText:()=>{const n=new Node('TEXT');page.appendChild(n);return n;}};
  const plan={groups:[{id:'g1',title:'Получатель',component:'Island',parentId:null,requirementIds:['r1']},{id:'g2',title:'Параметры',component:'Island',parentId:null,requirementIds:['r2']}],items:[{id:'name',parentId:'g1',component:'TextField',label:'Имя',requirementIds:['r1']},{id:'address',parentId:'g2',component:'TextField',label:'Адрес',requirementIds:['r2']},{id:'success',parentId:null,component:'StatusTracker',label:'Отправлено',requirementIds:['r3']},{id:'failure',parentId:null,component:'StatusTracker',label:'Отклонено',requirementIds:['r3']}],rules:[{id:'outcome1',kind:'outcome',text:'После отправки',targets:['success'],requirementIds:['r3']},{id:'outcome2',kind:'outcome',text:'При отказе',targets:['failure'],requirementIds:['r3']}],questions:[],limitations:[]};
  return {api,page,source,nodes,imports,library,Node,plan};
}
module.exports={fixture};
