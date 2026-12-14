"""Compare two prompt configurations for the product-description use case.
Requires OPENAI_API_KEY. Results are qualitative and require human review.
Run from repo root after setting OPENAI_API_KEY, or set it in environment.
"""
import csv, json, os, urllib.request, urllib.error
from pathlib import Path
API_KEY=os.environ.get('OPENAI_API_KEY')
BASE=os.environ.get('OPENAI_BASE_URL','https://api.openai.com/v1').rstrip('/')
MODEL=os.environ.get('OPENAI_MODEL','gpt-4o-mini')
if not API_KEY: raise SystemExit('Set OPENAI_API_KEY to run a real model comparison; no scores are fabricated.')
CASES=[
 {'id':'P1','product':{'brand':'Lenovo','model':'ThinkPad T14 Gen 2','processor':'Intel Core i5-1135G7','ram_gb':16,'storage_gb':512,'condition':'Bekas','price':6250000,'stock':3,'description':'Laptop bisnis tangguh.'}},
 {'id':'P2','product':{'brand':'Apple','model':'MacBook Air M1','processor':'Apple M1','ram_gb':8,'storage_gb':256,'condition':'Bekas','price':8750000,'stock':1,'description':'Laptop ringan.'}},
 {'id':'P3','product':{'brand':'Dell','model':'Latitude 5420','processor':'Intel Core i5-1145G7','ram_gb':16,'storage_gb':256,'condition':'Bekas','price':5850000,'stock':0,'description':'Laptop bisnis.'}},
]
PROMPTS={
 'config_A_concise':'Tulis deskripsi katalog Bahasa Indonesia 60-80 kata. Gunakan hanya fakta input. Jangan mengarang garansi, baterai, kondisi fisik detail, benchmark, atau kelengkapan. Sebut stok sesuai data.',
 'config_B_structured':'Tulis deskripsi katalog Bahasa Indonesia dalam 3 bagian: ringkasan, spesifikasi utama, catatan ketersediaan. Maksimal 100 kata. Gunakan hanya fakta input. Jangan mengarang garansi, baterai, kondisi fisik detail, benchmark, atau kelengkapan. Sebut stok sesuai data.'
}
def ask(system, product):
 body=json.dumps({'model':MODEL,'temperature':0.2,'messages':[{'role':'system','content':system},{'role':'user','content':'Buat deskripsi dari data berikut.\n'+json.dumps(product,ensure_ascii=False)}]}).encode()
 req=urllib.request.Request(BASE+'/chat/completions',data=body,headers={'Authorization':'Bearer '+API_KEY,'Content-Type':'application/json'})
 with urllib.request.urlopen(req,timeout=60) as resp: data=json.load(resp)
 return data['choices'][0]['message']['content'].strip()
def score(text, product):
 # Deterministic checks, not a substitute for human factuality/relevance review.
 lower=text.lower(); checks={
  'mentions_brand':product['brand'].lower() in lower,
  'mentions_model':product['model'].lower() in lower,
  'mentions_processor':product['processor'].lower() in lower,
  'mentions_ram':f"{product['ram_gb']} gb" in lower,
  'mentions_storage':f"{product['storage_gb']} gb" in lower,
  'mentions_price':str(product['price']) in text.replace('.','').replace(',',''),
  'does_not_invent_warranty':'garansi' not in lower,
  'does_not_invent_battery':'baterai' not in lower,
  'mentions_stock_state':('habis' in lower if product['stock']==0 else ('stok' in lower or 'tersedia' in lower)),
 }
 return checks
out=Path('data-science/outputs');out.mkdir(parents=True,exist_ok=True);rows=[]
for case in CASES:
 for config,prompt in PROMPTS.items():
  try:
   text=ask(prompt,case['product']);checks=score(text,case['product'])
   rows.append({'case_id':case['id'],'config':config,'model':MODEL,'output':text,'checks':checks,'pass_count':sum(checks.values()),'check_count':len(checks)})
  except Exception as e: rows.append({'case_id':case['id'],'config':config,'model':MODEL,'output':'','checks':{},'pass_count':0,'check_count':9,'error':str(e)})
(out/'genai_comparison.json').write_text(json.dumps(rows,ensure_ascii=False,indent=2),encoding='utf-8')
with (out/'genai_comparison.csv').open('w',newline='',encoding='utf-8-sig') as f:
 w=csv.DictWriter(f,fieldnames=['case_id','config','model','pass_count','check_count','output','checks','error']);w.writeheader()
 for r in rows:w.writerow({**r,'checks':json.dumps(r.get('checks',{}),ensure_ascii=False)})
for config in PROMPTS:
 group=[r for r in rows if r['config']==config]; total=sum(r['pass_count'] for r in group); possible=sum(r['check_count'] for r in group)
 print(f'{config}: deterministic checks {total}/{possible} ({total/possible*100:.1f}%)')
print(f'Results saved in {out}. Review each generated output manually before selecting a prompt.')
