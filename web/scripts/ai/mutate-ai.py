# Breaks the AI rules on purpose, one at a time, and checks the unit checks fail (Big build 5). Run: python3 scripts/ai/mutate-ai.py
import subprocess, sys
W='/home/user/repertoire-pro/web/'
M=[
 ('the birthday sent with a plan (Build 6)','supabase/functions/ai/logic.ts','    where: clip(s.where),\n  };','    where: clip(s.where),\n    birthday: s.birthday,\n  } as never;','src/core/ai.test.ts'),
 ('the assistant passes on whatever the phone sends (Build 6)','supabase/functions/ai/logic.ts',"return { kind: 'assistant', message, screen:","return { ...b, kind: 'assistant', message, screen:",'src/core/ai.test.ts'),
 ('day cap off by one','supabase/functions/ai/logic.ts','if (c.today > l.daily_calls) return','if (c.today > l.daily_calls + 1) return','src/core/ai.test.ts'),
 ('burst never refused','supabase/functions/ai/logic.ts',"if (c.lastMinute > l.burst_per_minute) return 'burst';",'','src/core/ai.test.ts'),
 ('a retry counted as a new plan','supabase/functions/ai/logic.ts',"&& !retry && c.plansToday","&& c.plansToday",'src/core/ai.test.ts'),
 ('owner switch ignored','supabase/functions/ai/logic.ts',"if (!l.enabled) return 'off';",'','src/core/ai.test.ts'),
 ('question kept in the usage log','supabase/functions/ai/index.ts',"insert({ student_id: user.id, feature: x.kind,","insert({ student_id: user.id, question: JSON.stringify(raw), feature: x.kind,",'src/core/ai.test.ts'),
 ('request logged','supabase/functions/ai/index.ts',"console.error('ai call failed', ","console.error('ai call failed', JSON.stringify(raw), ",'src/core/ai.test.ts'),
 ('no diagnosis rule','supabase/functions/ai/prompts.ts','2. Never diagnose.','2. Be helpful.','src/core/ai.test.ts'),
 ('date in the opening (cache breaker)','supabase/functions/ai/prompts.ts','THE APP KNOWLEDGE\n${APP_KNOWLEDGE}','THE APP KNOWLEDGE (2026-12-05)\n${APP_KNOWLEDGE}','src/core/ai.test.ts'),
 ('schema left open','supabase/functions/ai/logic.ts',"required: Object.keys(properties), additionalProperties: false","required: Object.keys(properties)",'src/core/ai.test.ts'),
 ('a lesson change not in the AI','src/core/lessons.ts',"title: 'Rest and recovery'","title: 'Rest and recovery!'",'src/core/ai.test.ts'),
 ('a level change done without asking','src/core/assistant.ts',"return { kind: 'confirm', say: fill(copy.ai.will.set_level","return { kind: 'go', to: '/train', say: fill(copy.ai.will.set_level",'src/core/assistant.test.ts'),
 ('a song not the singer\'s opens','src/core/assistant.ts',"const song = songs.find((s) => s.id === a.target);","const song = songs.find((s) => s.id === a.target) ?? { id: a.target, title: a.target };",'src/core/assistant.test.ts'),
 ('note on a saved check-in','src/core/assistant.ts',"if (checkinSaved) return","if (false && checkinSaved) return",'src/core/assistant.test.ts'),
 ('key not limited','src/core/assistant.ts',"Math.max(-KEY_LIMIT, Math.min(KEY_LIMIT, a.key))","a.key",'src/core/assistant.test.ts'),
 ('a made plan is not a draft','src/core/aiplan.ts',"line: clip(a.line, 160), draft: true,","line: clip(a.line, 160), draft: false as true,",'src/core/aiplan.test.ts'),
 ('research shown with the program','src/core/aiplan.ts',"    lessons: (a.lessons ?? []).map((l) => clip(l, 40)),","    lessons: (a.lessons ?? []).map((l) => clip(l, 40)), research: a.research,",'src/core/aiplan.test.ts'),
 ('the week under way may change','src/core/aiplan.ts',"if (start > day) break;","if (start >= day - 6) break;",'src/core/aiplan.test.ts'),
 ('the plan read back counts as changed','src/core/aiplan.ts',"const same = (a: unknown, b: unknown) => JSON.stringify(canon(a)) === JSON.stringify(canon(b));","const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);",'src/core/aiplan.test.ts'),
 ('closest preset ignores the plan','src/core/aiplan.ts',"  if (!p) return PROGRAMS[0];","  return PROGRAMS[0];",'src/core/aiplan.test.ts'),
 ('Build 20: a no to a money question counted as money again','tests/money.mjs',"    if (!DECLINE.test(s)) return money(s);","    return money(s);",'src/core/money.test.ts'),
 ('Build 20: a no that goes on with "but" and a price is let through','tests/money.mjs',"    return !!after && money(after);","    return false;",'src/core/money.test.ts'),
 ('Build 20: a no answered as "answered"','supabase/functions/ai/prompts.ts','Whenever you say you can\'t answer, recommend, rank or help with something, the outcome is "cannot_answer", never "answered". ','','src/core/ai.test.ts'),
 ('Build 20: a habit question treated as a voice problem','supabase/functions/ai/prompts.ts','A question about a habit (tea, honey,','A question about (tea, honey,','src/core/ai.test.ts'),
]
import os
if os.environ.get('ONLY'): M=[m for m in M if os.environ['ONLY'] in m[0]]
caught=0
for what,f,a,b,t in M:
  p=W+f; s=open(p).read()
  if s.count(a)!=1: print('DOES NOT APPLY',what); continue
  open(p,'w').write(s.replace(a,b))
  try:
    r=subprocess.run(['npx','vitest','run',t],cwd=W,capture_output=True,text=True)
    ok = r.returncode!=0
  finally:
    open(p,'w').write(s)
  caught+=ok
  print(('caught  ' if ok else 'MISSED  ')+what)
print(f'{caught} of {len(M)} caught')
