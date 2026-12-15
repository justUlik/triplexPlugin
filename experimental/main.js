// Independent, read-only Pixso surface. No canvas/storage mutation in E0–E2.
function labText(value, max = 500) { return typeof value === 'string' ? value.slice(0, max) : ''; }
function labCatalog(assets, libraryKey) {
  const out = [], seen = new Set(), visited = new Set();
  function visit(list, parent, depth = 0) {
    if(depth>100)throw new Error('Вложенность каталога превышает 100 уровней.');
    for (const asset of list || []) {
      if (!asset || typeof asset !== 'object') continue;
      if(visited.has(asset))continue;
      visited.add(asset);
      if (typeof asset.key === 'string' && !seen.has(asset.key)) {
        if (out.length >= 10000) throw new Error('В каталоге больше 10000 записей. Сузьте выбор библиотеки; данные не обрезаны.');
        seen.add(asset.key);
        out.push({ key: asset.key, name: labText(asset.name), type: labText(asset.type, 80), libraryKey, ...(parent ? {parentKey: parent} : {}) });
      }
      if (Array.isArray(asset.variants)) visit(asset.variants, asset.key || parent, depth+1);
    }
  }
  visit(assets);
  return out;
}
async function labInspect(api) {
  const selection = api.currentPage.selection || [];
  if (selection.length !== 1 || selection[0].type !== 'FRAME') throw new Error('Выделите один FRAME на текущей странице. GROUP и INSTANCE не подходят.');
  const root = selection[0];
  const nodes = [], seen = new Set();
  function visit(node, parentId, depth) {
    if (depth > 100 || nodes.length >= 2000) throw new Error('Фрейм слишком большой для E1: до 2000 узлов и 100 уровней. Данные не обрезаны.');
    if (seen.has(node.id)) throw new Error('Обнаружена повторная ссылка узла.');
    seen.add(node.id);
    const record = {id:node.id,type:node.type,name:labText(node.name),parentId,width:node.width,height:node.height};
    if (node.type === 'TEXT') {
      if (typeof node.characters === 'string' && node.characters.length > 12000) throw new Error('Текстовый слой больше 12000 символов; выберите меньший фрейм.');
      record.text = node.characters;
    }
    if (node.type === 'INSTANCE') {
      record.componentKey = node.mainComponent?.key || null;
      record.componentName = labText(node.mainComponent?.name);
      const properties = node.componentProperties;
      if (properties && typeof properties === 'object') {
        record.properties = {};
        for (const [key, property] of Object.entries(properties)) {
          if (!property || typeof property !== 'object') continue;
          if (typeof property.value === 'string' && property.value.length > 12000) throw new Error('Свойство компонента больше 12000 символов.');
          if (['string','number','boolean'].includes(typeof property.value)) record.properties[key] = {type: property.type, value: property.value};
        }
      }
    }
    nodes.push(record);
    for (const child of node.children || []) visit(child, node.id, depth + 1);
  }
  visit(root, null, 0);
  if (typeof api.getLibraryListAsync !== 'function' || typeof api.getLibraryByKeyAsync !== 'function') throw new Error('Pixso API не предоставляет чтение подключённых библиотек.');
  const listed = await api.getLibraryListAsync();
  const libraries = (Array.isArray(listed) ? listed : [listed]).filter(item => item?.key && item.subscribed);
  const catalogs = [];
  for (const library of libraries) {
    const data = await api.getLibraryByKeyAsync(library.key);
    const components = labCatalog(data?.componentList, library.key);
    if (components.length) catalogs.push({key:library.key,name:labText(library.name || data?.name),components});
  }
  if (!catalogs.length) throw new Error('Подключённые библиотеки не вернули каталог. Подключите Triplex в Pixso и повторите E1.');
  const instanceKeys = new Set(nodes.map(n => n.componentKey).filter(Boolean));
  const candidates = catalogs.filter(c => c.components.some(a => instanceKeys.has(a.key)) || /triplex/i.test(c.name));
  let catalog;
  if (candidates.length === 1) catalog = candidates[0];
  else if (candidates.length > 1 || catalogs.length > 1) throw new Error('Неоднозначная библиотека: ' + catalogs.map(c => c.name || c.key).join(', ') + '. Оставьте одну нужную библиотеку для изолированного теста.');
  else catalog = catalogs[0];
  if (api.currentPage.selection?.length !== 1 || api.currentPage.selection[0].id !== root.id || root.removed) throw new Error('Выделение изменилось во время чтения. Повторите E1.');
  const result = {stage:'E1',frame:{id:root.id,name:labText(root.name)},nodes,catalog,readOnly:true,limitations:['E1 читает каталог и текущие свойства. Импорт, проверка всех вариантов и рисование здесь не выполняются.']};
  if (JSON.stringify(result).length > 500000) throw new Error('Результат E1 превышает 500000 символов. Выберите меньший фрейм/каталог; данные не обрезаны.');
  return result;
}
if (typeof pixso !== 'undefined') {
  pixso.showUI(__html__, {width:620,height:900,title:'ChatToDesign · лаборатория E0–E2'});
  let labBusy = false;
  pixso.ui.onmessage = async message => {
    if (message?.type !== 'labInspect') return;
    if (labBusy) return;
    labBusy = true;
    try { pixso.ui.postMessage({type:'labInspection',requestId:message.requestId,result:await labInspect(pixso)}); }
    catch (error) { pixso.ui.postMessage({type:'labInspection',requestId:message.requestId,error:error.message}); }
    finally { labBusy = false; }
  };
}
if (typeof module !== 'undefined') module.exports = {labCatalog,labInspect};
