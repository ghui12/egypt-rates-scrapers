import fs from 'fs';
import path from 'path';
const outDir = path.join(process.cwd(),'out');
if(!fs.existsSync(outDir)) fs.mkdirSync(outDir,{recursive:true});
const banks = [
  { key: 'nbe', url: 'https://www.nbe.com.eg/NBE/E/' },
  { key: 'banquemisr', url: 'https://www.banquemisr.com/en/Home/CAPITAL-MARKETS/Exchange-Rates-and-Currencies' },
  { key: 'cib', url: 'https://www.cibeg.com/en/currency-converter' },
  { key: 'alex', url: 'https://www.alexbank.com/en/retail/currencies-exchange-rates.html' },
  { key: 'qnb', url: 'https://www.qnb.com/sites/qnb/qnbegypt/page/en/enexchangerates.html' },
  { key: 'adib', url: 'https://www.adib.eg/en/personal-banking/foreign-currency-exchange' },
  { key: 'aaib', url: 'https://www.arabbank.com.eg/en/exchange-rates' },
  { key: 'faisal', url: 'https://www.faisalbank.com.eg/en/Pages/ExchangeRates.aspx' },
  { key: 'cairo', url: 'https://www.banqueducaire.com.eg/en/exchange-rates' },
  { key: 'hdb', url: 'https://hdb-egypt.com/en/exchange-rates' },
  { key: 'baraka', url: 'https://www.albaraka-bank.com.eg/en/exchange-rates' },
  { key: 'canal', url: 'https://www.suezcanalbank.com/en/exchange-rates' }
];

import axios from 'axios';
import cheerio from 'cheerio';

function extractFromTable(html) {
  const $ = cheerio.load(html);
  const rows = [];
  $('table tr').each((i, tr) => {
    const tds = $(tr).find('td');
    if(tds.length < 2) return;
    const txt = $(tds[0]).text().trim();
    const code = (txt.match(/(USD|EUR|GBP|SAR|AED)/i) || [null])[0];
    if(!code) return;
    const buy = parseFloat($(tds[1]).text().replace(/,/g,'')) || null;
    const sell = parseFloat($(tds[2]).text().replace(/,/g,'')) || null;
    if(buy && sell) rows.push({ currency: code.toUpperCase(), buy, sell });
  });
  return rows;
}

async function fetchBank(b){
  try{
    const { data } = await axios.get(b.url, { timeout: 15000, headers: { 'User-Agent': 'Mozilla/5.0' } });
    const results = extractFromTable(data);
    return results.map(r=>({ bank: b.key, bank_name: b.key, currency: r.currency, buy: r.buy, sell: r.sell, updated: new Date().toISOString(), source: b.url }));
  }catch(e){
    console.error('err', b.key, e.message);
    return [];
  }
}

(async ()=>{
  const all = [];
  for(const b of banks){
    const r = await fetchBank(b);
    r.forEach(x=> all.push(x));
    await new Promise(r=>setTimeout(r, 800));
  }
  fs.writeFileSync(path.join(outDir,'rates.json'), JSON.stringify(all, null, 2));
  fs.writeFileSync(path.join(outDir,'gold.json'), JSON.stringify([{karat:24,price:3200},{karat:22,price:2933}], null, 2));
  console.log('Scrape done. Wrote', all.length, 'rows.');
})();
