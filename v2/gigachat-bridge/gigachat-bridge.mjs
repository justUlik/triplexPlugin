import { execFile } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

function requireInstalled(specifier) {
  const packageName = specifier.split('/')[0];
  const starts = [dirname(fileURLToPath(import.meta.url)), process.cwd()];
  const tried = [];
  const seen = new Set();
  for (const start of starts) {
    let dir = start;
    while (!seen.has(dir)) {
      seen.add(dir);
      tried.push(join(dir, 'node_modules', packageName));
      try {
        return createRequire(join(dir, 'package.json'))(specifier);
      } catch (error) {
        if (error?.code !== 'MODULE_NOT_FOUND' || !String(error.message).includes(packageName)) throw error;
      }
      const parent = dirname(dir);
      if (parent === dir) break;
      dir = parent;
    }
  }
  throw new Error(`Не найден пакет ${packageName}. Искал:\n${tried.join('\n')}\nЗапускайте мост из папки dist/gigachat-bridge: node gigachat-bridge.mjs`);
}

const mammoth = requireInstalled('mammoth');
const pdfParse = requireInstalled('pdf-parse/lib/pdf-parse.js');

const host = '127.0.0.1';
const port = 43127;
const token = randomBytes(24).toString('hex');
let running = false;

function reply(response, status, body) {
  response.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
  response.end(JSON.stringify(body));
}

function readCliAnswer(stdout, stage) {
  const text = stdout.trim().replace(/^```(?:json)?\s*([\s\S]*?)\s*```$/i, '$1');
  const output = JSON.parse(text);
  if (Array.isArray(output)) {
    if (output.length && output.every(item => Number.isInteger(item?.id) && typeof item.text === 'string')) {
      return JSON.stringify({ items: output });
    }
    const result = [...output].reverse().find(event =>
      event?.type === 'result' && (event.result != null || event.response != null || event.is_error || event.error));
    if (result) return readCliAnswer(JSON.stringify(result), stage);
    const messages = output.filter(event =>
      event?.role === 'assistant' || event?.type === 'assistant' || event?.message?.role === 'assistant');
    const deltas = messages.filter(event => event.delta === true);
    const answer = (deltas.length ? deltas : messages.slice(-1)).map(event => {
      const content = event.message?.content ?? event.content ?? event.text;
      if (typeof content === 'string') return content;
      if (Array.isArray(content)) return content.filter(block => block?.type === 'text').map(block => block.text).join('');
      return '';
    }).join('');
    if (answer.trim()) return answer;
    const types = [...new Set(output.map(event => event?.type || event?.role || typeof event))];
    throw new Error('CLI вернул массив без ответа модели. Типы элементов: ' + types.slice(0, 8).join(', ') + '.');
  }
  if (output?.is_error || output?.error) throw new Error('CLI сообщил об ошибке.');
  const answer = output?.result ?? output?.response ?? output;
  if (typeof answer === 'string' && answer.trim()) return answer;
  if ((stage === 'documents' && ((Array.isArray(answer?.requirements) && Array.isArray(answer?.questions)) || (Array.isArray(answer?.reviewedRequirementIds) && Array.isArray(answer?.conflicts) && Array.isArray(answer?.questions)))) || (stage === 'form' && (Array.isArray(answer?.groups) || Array.isArray(answer?.changes))) || (stage === 'flow' && Array.isArray(answer?.states) && Array.isArray(answer?.transitions))) return JSON.stringify(answer);
  if (['reply', 'configure', 'list'].includes(answer?.action) || Array.isArray(answer?.items) || Array.isArray(answer?.states) || typeof answer?.reason === 'string') return JSON.stringify(answer);
  const fields = Object.keys(output || {}).slice(0, 8).join(', ');
  throw new Error('Неожиданные поля ответа CLI: ' + (fields || 'нет') + '.');
}

function runGigaCode(prompt, stage) {
  return new Promise((resolve, reject) => {
    const request = 'Ответь только текстом. Для этой задачи не нужны инструменты, файлы и команды.\n' + prompt;
    execFile('gigacode', ['-p', request, '--output-format', 'json'], {
      timeout: 90_000,
      maxBuffer: 512 * 1024,
      windowsHide: true
    }, (error, stdout) => {
      if (error) {
        if (error.code === 'ENOENT') {
          reject(new Error('Команда gigacode не найдена в PATH. Проверьте gigacode --help в этом терминале.'));
        } else if (error.killed) {
          reject(new Error('GigaCode CLI не ответил за 90 секунд.'));
        } else {
          reject(new Error('GigaCode CLI завершился с ошибкой. Проверьте его авторизацию и неинтерактивный запуск в терминале.'));
        }
        return;
      }
      try {
        resolve(readCliAnswer(stdout, stage));
      } catch (error) {
        reject(new Error(error instanceof SyntaxError
          ? 'Вывод GigaCode CLI не удалось прочитать как JSON.'
          : error.message));
      }
    });
  });
}

export async function extractPdfText(buffer, parse = pdfParse) {
  let completed=0; const failures=[];
  const result=await parse(buffer,{pagerender:async page=>{
    try {
      const content=await page.getTextContent({normalizeWhitespace:false,disableCombineTextItems:false});
      let text='',lastY;
      for(const item of content.items){text+=(lastY===undefined||lastY===item.transform[5]?'':'\n')+item.str;lastY=item.transform[5];}
      if(!text.trim())throw new Error('Страница PDF не содержит текста; требуется OCR или проверка пустой страницы.');
      completed++;return text;
    } catch(error){failures.push(error);throw error;}
  }});
  if(failures.length||!Number.isInteger(result.numpages)||completed!==result.numpages)throw new Error('PDF извлечён не полностью: ошибка или страница без текста. Требуется OCR/проверка каждой страницы.');
  return result.text;
}

export async function extractDocument(body) {
      const { name, format, dataBase64 } = body;
      if (!['txt','md','docx','pdf'].includes(format) || typeof name !== 'string' || typeof dataBase64 !== 'string' || !dataBase64 || !/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(dataBase64)) throw new Error('Некорректный файл или формат.');
      const buffer = Buffer.from(dataBase64, 'base64');
      if (buffer.length > 12 * 1024 * 1024) throw new RangeError('Файл превышает 12 MiB.');
      let text;
      if (format === 'docx') { if (buffer.subarray(0,2).toString() !== 'PK') throw new Error('Некорректный DOCX.'); text = (await mammoth.extractRawText({buffer})).value; }
      else if (format === 'pdf') { if (buffer.subarray(0,5).toString() !== '%PDF-') throw new Error('Некорректный PDF.'); text = await extractPdfText(buffer); }
      else { text = new TextDecoder('utf-8',{fatal:true}).decode(buffer); if(text.includes('\u0000')) throw new Error('Ожидается текст UTF-8.'); }
      if (!text.trim()) throw new Error('В файле нет извлекаемого текста. Для скана требуется OCR.');
      if (text.length > 2000000) throw new RangeError('Извлечённый текст превышает 2 000 000 символов.');

 return {name:name.slice(0,240),format,text};
}

export function createBridgeServer(connectionToken = token) { return createServer(async (request, response) => {
  const origin = request.headers.origin;
  if (request.headers.host !== host + ':' + port ||
      (origin && origin !== 'null' && !/^https?:\/\/(?:127\.0\.0\.1|localhost)(?::\d+)?$/.test(origin))) {
    reply(response, 403, { error: 'Доступен только локальный интерфейс плагина.' });
    return;
  }
  if (origin) response.setHeader('Access-Control-Allow-Origin', origin);
  response.setHeader('Vary', 'Origin');
  if (!['/plan', '/extract'].includes(request.url)) {
    reply(response, 404, { error: 'Маршрут не найден.' });
    return;
  }
  if (request.method === 'OPTIONS') {
    response.writeHead(204, {
      'Access-Control-Allow-Methods': 'POST',
      'Access-Control-Allow-Headers': 'Authorization, Content-Type',
      'Access-Control-Allow-Private-Network': 'true'
    });
    response.end();
    return;
  }
  if (request.method !== 'POST' || request.headers.authorization !== 'Bearer ' + connectionToken) {
    reply(response, 401, { error: 'Введите действующий код подключения из терминала.' });
    return;
  }

  const chunks = [];
  let bytes = 0;
  let prompt, stage;
  try {
    for await (const chunk of request) {
      bytes += chunk.length;
      if (bytes > (request.url === '/extract' ? 17 * 1024 * 1024 : 256 * 1024)) {
        reply(response, 413, { error: 'Запрос слишком большой.' });
        return;
      }
      chunks.push(chunk);
    }
    const body = JSON.parse(Buffer.concat(chunks).toString('utf8'));
    if (request.url === '/extract') {
      reply(response,200,await extractDocument(body)); return;

    }
    ({prompt,stage} = body);
    if (stage !== undefined && !['documents','form','flow'].includes(stage)) throw new Error('Неизвестный этап.');
    if (typeof prompt !== 'string' || !prompt.trim()) {
      reply(response, 400, { error: 'Запрос должен содержать непустой текст prompt.' });
      return;
    }
    if (prompt.length > 48000) {
      reply(response, 413, { error: 'Контекст диалога слишком большой: ' + prompt.length + ' символов при лимите 48000. Запрос не отправлен в GigaCode.' });
      return;
    }
  } catch(error) {
    reply(response, error instanceof RangeError ? 413 : 400, { error: error.message || 'Некорректный запрос.' });
    return;
  }
  if (running) {
    reply(response, 409, { error: 'GigaCode уже обрабатывает запрос. Попробуйте после его завершения.' });
    return;
  }
  running = true;
  const startedAt=Date.now();
  console.log('[Pixso] Запускаю GigaCode CLI · '+prompt.length+' символов.');
  try {
    const result=await runGigaCode(prompt, stage);
    const elapsedMs=Date.now()-startedAt;
    console.log('[Pixso] Ответ CLI · '+elapsedMs+' мс · '+result.length+' символов.');
    reply(response, 200, { result, metrics:{elapsedMs,promptCharacters:prompt.length,resultCharacters:result.length} });
  } catch (error) {
    console.error('[Pixso] Ошибка через '+(Date.now()-startedAt)+' мс · ' + error.message);
    reply(response, 502, { error: error.message });
  } finally {
    running = false;
  }
});

}
const server = createBridgeServer();
server.on('error', error => {
  console.error('Не удалось запустить мост GigaCode:', error.message);
  process.exitCode = 1;
});
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) server.listen(port, host, () => {
  console.log('Мост Pixso · проверка формата CLI:', fileURLToPath(import.meta.url));
  console.log('Мост GigaCode запущен на http://' + host + ':' + port);
  console.log('Код подключения для Pixso: ' + token);
});
