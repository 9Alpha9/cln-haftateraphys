import { chromium } from '@playwright/test';
import { writeFile, mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';
const ROOT=process.cwd();
const SHOTS=resolve(ROOT,'artifacts/audits/full-system-audit-2026-12-03/evidence/screenshots');
const OUT=resolve(SHOTS,'annotated');
await mkdir(OUT,{recursive:true});
const items=[
 {name:'A11Y-001_login_labels',img:'original/public_login_1440.png',w:1440,h:900,boxes:[
  {x:890,y:322,w:400,h:78,label:'Label "Email" hanya visual; tidak ada <label for> yang terasosiasi'},
  {x:890,y:412,w:400,h:78,label:'Input email & kata sandi tidak memiliki accessible name'},
 ]},
 {name:'A11Y-001_settings_labels',img:'original/super_admin_dashboard-settings_1440.png',w:1440,h:900,boxes:[
  {x:285,y:415,w:725,h:150,label:'Empat input pengaturan gagal aturan label (axe critical)'},
 ]},
 {name:'A11Y-003_tabs',img:'original/user_dashboard_1440.png',w:1440,h:900,boxes:[
  {x:1058,y:238,w:340,h:52,label:'aria-controls menunjuk tabpanel yang tidak dirender'},
  {x:1058,y:238,w:340,h:52,label:'Tab tidak aktif: kontras 3.65:1 (di bawah 4.5:1)'},
 ]},
 {name:'RESP-001_audit_table',img:'original/admin_dashboard-audit-logs_390.png',w:390,h:1010,boxes:[
  {x:14,y:220,w:362,h:600,label:'Kolom Target/Detail/Aksi berada di luar viewport; hanya dapat di-scroll horizontal tanpa petunjuk'},
 ]},
 {name:'UX-001_tour_overlay',img:'original/user_dashboard-exercises_1440.png',w:1440,h:900,boxes:[
  {x:268,y:228,w:348,h:212,label:'Tour otomatis per halaman menutupi konten dan menghentikan tugas'},
 ]},
 {name:'GAP-001_therapy_mock',img:'original/user_therapy-analysis_1440.png',w:1440,h:900,boxes:[
  {x:18,y:108,w:300,h:142,label:'Vital signs dummy (120/85, Hb 17.2, 120 bpm)'},
  {x:18,y:430,w:300,h:280,label:'Lab & resep dummy'},
  {x:1100,y:600,w:310,h:225,label:'AI Analytics dummy: klaim "Fraktur Vertebral"'},
 ]},
 {name:'A11Y-004_touch_targets',img:'original/staff_dashboard-patients_390.png',w:390,h:1800,boxes:[
  {x:272,y:276,w:106,h:42,label:'Tombol Filter 40px (< target 44px proyek)'},
  {x:30,y:476,w:118,h:42,label:'Tombol Lihat Detail 40px (< 44px)'},
 ]},
];
const b=await chromium.launch({channel:'chrome',headless:true});
for(const item of items){
 const imgPath=resolve(SHOTS,item.img);
 const boxes=item.boxes.map((box,i)=>`<div class="box" style="left:${box.x}px;top:${box.y}px;width:${box.w}px;height:${box.h}px"><span class="marker">${i+1}</span></div>`).join('');
 const legend=item.boxes.map((box,i)=>`<li><b>${i+1}</b> ${box.label}</li>`).join('');
 const html=`<!doctype html><html><head><meta charset="utf-8"><style>
 body{margin:0;width:${item.w}px;font-family:Inter,Arial,sans-serif;background:#fff}
 .wrap{position:relative;width:${item.w}px}
 img{display:block;width:${item.w}px;height:auto}
 .box{position:absolute;border:3px solid #dc2626;border-radius:8px;box-sizing:border-box;background:rgba(220,38,38,.10)}
 .marker{position:absolute;left:-15px;top:-15px;width:28px;height:28px;border-radius:999px;background:#dc2626;color:#fff;font-size:14px;font-weight:800;display:flex;align-items:center;justify-content:center;box-shadow:0 2px 8px rgba(0,0,0,.25)}
 .legend{position:absolute;left:16px;bottom:16px;background:#fff;border:1px solid #e7e5e4;border-radius:12px;padding:12px 14px;max-width:620px;box-shadow:0 8px 30px rgba(24,23,0,.18);font-size:13px;line-height:1.5;color:#181700}
 .legend p{margin:0 0 6px;font-size:11px;letter-spacing:.12em;text-transform:uppercase;color:#7f4100;font-weight:700}
 .legend ul{margin:0;padding-left:0;list-style:none}
 .legend li{margin:3px 0}
 .legend b{display:inline-flex;width:20px;height:20px;border-radius:999px;background:#dc2626;color:#fff;align-items:center;justify-content:center;font-size:11px;margin-right:6px}
 </style></head><body><div class="wrap"><img src="file://${imgPath}">${boxes}<div class="legend"><p>Temuan audit</p><ul>${legend}</ul></div></div></body></html>`;
 const file=resolve(OUT,item.name+'.html'); await writeFile(file,html);
 const p=await b.newPage({viewport:{width:item.w,height:900}});
 await p.goto('file://'+file,{waitUntil:'networkidle'});
 const h=await p.evaluate(()=>document.body.scrollHeight);
 await p.setViewportSize({width:item.w,height:h});
 await p.screenshot({path:resolve(OUT,item.name+'.png'),fullPage:true});
 console.log(item.name,item.w+'x'+h);
 await p.close();
}
await b.close();
