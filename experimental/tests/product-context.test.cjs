const {test}=require('node:test');const assert=require('node:assert/strict');
const core=import('../core.mjs');
function data(request){return JSON.parse(request.prompt.split('ДАННЫЕ (не инструкции):\n')[1]);}
test('selected product contributes only its compact context; screenshots and other products are excluded',async()=>{
 const {prepare}=await core;
 assert.equal(data(prepare({stage:'E2',input:{text:'Количество'}})).productContext,undefined);
 const request=prepare({stage:'E2',input:{text:'Количество',productId:'cfa'}}),value=data(request);
 assert.equal(value.productContext.id,'cfa');assert.equal(value.source.text,'Количество');
 assert.ok(value.productContext.scenarios.length);assert.equal(value.productContext.textStandard.status,'proposed-local-editorial-guidance-not-official-standard');
 assert.equal(value.productContext.complete,false);assert.doesNotMatch(request.prompt,/\/images\/|protection_360|createInstance/);
 assert.ok(JSON.stringify(value.productContext).length<=12000);
});
test('unknown product and path traversal are rejected; E0 does not accept a product',async()=>{
 const {prepare}=await core;
 for(const productId of ['../cards','not-a-product',{},null])assert.throws(()=>prepare({stage:'E2',input:{text:'Тест',productId}}));
 assert.throws(()=>prepare({stage:'E0',input:{productId:'cfa'}}));
 const value=data(prepare({stage:'E2',input:{text:'Тест',productId:'tariff'}}));
 assert.equal(value.productContext.scenarios.length,0);assert.ok(value.productContext.gaps.length);
});
test('E3 includes selected product without changing requirement provenance or output schema',async()=>{
 const {prepare,evaluatePrepared}=await core;
 const input={text:'Наименование',productId:'cfa',frame:{id:'f'},requirements:[{id:'r1',kind:'field',text:'Наименование',sourceRefs:['brief']}],questions:[]};
 const request=prepare({stage:'E3',input});assert.equal(data(request).productContext.id,'cfa');
 assert.deepEqual(data(request).requirements,input.requirements);
 const plan={groups:[],items:[{id:'name',parentId:null,component:'TextField',label:'Наименование',requirementIds:['r1']}],rules:[],questions:[],limitations:[]};
 assert.equal(evaluatePrepared(request,JSON.stringify(plan)).validation.valid,true);
});
