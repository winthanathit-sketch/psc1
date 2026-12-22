#!/usr/bin/env python3
"""สร้าง learn.html (ศูนย์เรียนรู้) จาก index.html โดยไม่แก้ index.html"""
import os
D=os.path.dirname(os.path.abspath(__file__));R=os.path.dirname(D)
s=open(os.path.join(R,'index.html'),encoding='utf-8').read()
def rep(a,b):
    global s
    assert a in s,('MISSING',a[:100]); s=s.replace(a,b,1)
rep('<title>','<title>ศูนย์เรียนรู้ · ')
rep('<h1>จำลองเหตุการณ์เครือข่าย</h1>','<h1>ศูนย์เรียนรู้ระบบเครือข่ายและกล้องวงจรปิด</h1>')
rep('<a href="index.html" class="on">จำลองเหตุการณ์</a><a href="walk.html">เดินชมอาคาร</a><a href="learn.html">ศูนย์เรียนรู้</a>','<a href="index.html">จำลองเหตุการณ์</a><a href="walk.html">เดินชมอาคาร</a><a href="learn.html" class="on">ศูนย์เรียนรู้</a>')
i=s.index('<p>',s.index('<nav class="tabs">'));j=s.index('</p>',i)
s=s[:i]+'<p>อุปกรณ์เครือข่ายและกล้องวงจรปิดจาก WTC ติดตั้งในอาคารนี้ · เลือกจุดเรียนรู้ ให้ผู้นำชมอธิบาย หรือคลิกอุปกรณ์และกล้องในฉาก</p>'+s[j+4:]
css=""".lrn{max-width:1240px;margin:0 auto;padding:18px 16px 40px;display:grid;grid-template-columns:1fr 1fr;gap:16px}@media(max-width:860px){.lrn{grid-template-columns:1fr}}
.lcard{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:16px 18px}.lcard h2{font-size:18px;margin:0 0 10px}.lcard h3{font-size:15px;margin:14px 0 6px}
.lrow{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px}.lrow button{flex:1;min-height:42px;border-radius:10px;border:1px solid var(--line);background:var(--card);color:var(--ink);font-size:14px;cursor:pointer;font-family:inherit}.lrow button[aria-pressed=true]{background:#0a5cff;color:#fff;border-color:#0a5cff}
#lN{font-size:19px;margin:12px 0 6px;color:#0a2a66}.lt{width:100%;border-collapse:collapse;font-size:14.5px}.lt td{padding:6px 4px;border-bottom:1px solid var(--line);vertical-align:top}.lt td:first-child{color:var(--mut);width:28%}
.chain{display:flex;flex-wrap:wrap;align-items:center;gap:4px;margin-top:10px;font-size:13px}.chain .ch{padding:4px 9px;border-radius:999px;border:1px solid var(--line);background:rgba(127,127,127,.06)}.chain .ch.on{background:#0a5cff;color:#fff;border-color:#0a5cff;font-weight:600}.chain .ch.bad{background:#c8102e;color:#fff;border-color:#c8102e}.chain .ar{color:var(--mut)}
.limp{display:none;margin-top:10px;border-left:5px solid #c8102e;padding:8px 12px;border-radius:10px;background:rgba(200,16,46,.06);font-size:14px;line-height:1.6}.limp .x{color:#c8102e}.limp .o{color:#1f8a4c}.limp .ld{margin-top:4px;font-weight:600}
#lFeed{width:100%;max-width:480px;aspect-ratio:16/9;border-radius:10px;background:#101418;display:block}.lft{font-size:13px;color:var(--mut);margin-bottom:4px}
#lCams tr{cursor:pointer}#lCams tr.sel td{background:rgba(10,92,255,.1)}#lCams td.ok{color:#1f8a4c}#lCams td.bad{color:#c8102e;font-weight:600}
.lban{display:none;position:absolute;left:50%;top:12px;transform:translateX(-50%);background:#c8102e;color:#fff;padding:9px 18px;border-radius:12px;font-size:15px;font-weight:600;z-index:7;max-width:calc(100% - 24px);text-align:center}
main{display:none!important}#fwBan,#impact{display:none!important}
"""
rep('</style>',css+'</style>')
rep('<div id="wrap"></div>','<div id="wrap"></div>\n<div class="lban" id="lBan" role="alert"></div>')
sec='''<section class="lrn" aria-label="ศูนย์เรียนรู้">
<div class="lcard"><h2>เส้นทางการเรียนรู้</h2>
<div class="lrow"><select id="lStn" class="dd ddw" aria-label="เลือกจุดเรียนรู้"></select></div>
<div class="lrow"><button id="lPrev">◀ ก่อนหน้า</button><button id="lAuto" aria-pressed="false">▶ นำชมอัตโนมัติ</button><button id="lNext">ถัดไป ▶</button></div>
<h3 id="lN"></h3><table class="lt"><tr><td>ทำหน้าที่</td><td id="lW"></td></tr><tr><td>ติดตั้งที่</td><td id="lWh"></td></tr><tr><td>เชื่อมกับ</td><td id="lLk"></td></tr><tr><td>ถ้าเสีย</td><td id="lF"></td></tr></table>
<h3>เส้นทางข้อมูล</h3><div class="chain" id="lC1" aria-label="เส้นทาง WiFi"></div><div class="chain" id="lC2" aria-label="เส้นทางกล้อง"></div></div>
<div class="lcard"><h2>สถานการณ์จำลอง</h2><select id="lSit" class="dd ddw" aria-label="เลือกสถานการณ์"></select>
<div id="lImp" class="limp" role="status"><b id="lImpT"></b><div id="lImpX"></div><div id="lImpO"></div><div id="lImpD" class="ld"></div></div>
<h3>ภาพจากกล้อง</h3><div id="lFeedT" class="lft"></div><canvas id="lFeed" width="320" height="180" aria-label="ภาพสดจากกล้องที่เลือก"></canvas>
<h3>กล้องทั้งหมด (คลิกเพื่อดูภาพ)</h3><div class="scroll"><table class="devs" style="min-width:0"><thead><tr><th>รหัส</th><th>ตำแหน่ง</th><th>สถานะ</th></tr></thead><tbody id="lCams"></tbody></table></div></div>
</section>
'''
rep('<main>',sec+'<main>')
rep('[27,-8]','[34,-10]')
rep('bbUpdate(dt);chatUpdate(dt);','bbUpdate(dt);chatUpdate(dt);if(window.learnUpdate)learnUpdate(dt);')
blk=open(os.path.join(D,'learn_block.js'),encoding='utf-8').read()
k=s.rindex('requestAnimationFrame(loop);')
s=s[:k]+blk+'\n'+s[k:]
open(os.path.join(R,'learn.html'),'w',encoding='utf-8').write(s)
print('learn.html',len(s))
