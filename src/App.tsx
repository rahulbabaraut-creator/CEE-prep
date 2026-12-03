import { useMemo, useState } from 'react';
import { BookOpen, Home, FlaskConical, Brain, Atom, Leaf, PawPrint, Search, Sun, Moon, ChevronRight, ClipboardList, GraduationCap, Menu, X, CheckCircle2, Clock3, Target, Sparkles, MessageCircle, StickyNote, Trash2 } from 'lucide-react';
import { subjects } from './content';
import VisualLab from './VisualLab';

type Note = { id:string; subject:string; chapter:string; body:string; updated:string };
type ChatMessage = { role:'user'|'assistant'; text:string };
const readNotes = ():Note[] => { try { const v=JSON.parse(localStorage.getItem('sscee-notes') || '[]'); return Array.isArray(v)?v:[]; } catch { return []; } };

export default function App() {
 const [activeSubject,setActiveSubject]=useState('physics');
 const [activeChapter,setActiveChapter]=useState('mechanics-motion');
 const [tab,setTab]=useState('Lesson');
 const [selected,setSelected]=useState<Record<string,number>>({});
 const [revealed,setRevealed]=useState<Record<string,boolean>>({});
 const [query,setQuery]=useState('');
 const [mobileNav,setMobileNav]=useState(false);
 const [dark,setDark]=useState(true);
 const [notes,setNotes]=useState<Note[]>(readNotes);
 const [noteText,setNoteText]=useState('');
 const [chatInput,setChatInput]=useState('');
 const [chat,setChat]=useState<ChatMessage[]>([{role:'assistant',text:'Welcome to StudySphere CEE. Ask about this chapter. Live AI answers require an AI service connection.'}]);
 const [chatBusy,setChatBusy]=useState(false);
 const subject=subjects.find(s=>s.id===activeSubject) || subjects[0];
 const chapter=subject.chapters.find(c=>c.id===activeChapter) || subject.chapters[0];
 const allChapters=subjects.flatMap(s=>s.chapters.map(c=>({...c,subject:s.name,subjectId:s.id})));
 const filtered=useMemo(()=>allChapters.filter(c=>(c.title+' '+c.subject+' '+c.subtitle).toLowerCase().includes(query.toLowerCase())),[query]);
 const icons:Record<string,any>={zoology:PawPrint,botany:Leaf,chemistry:FlaskConical,physics:Atom,mat:Brain};
 const totalQuestions=subjects.reduce((n,s)=>n+s.chapters.reduce((m,c)=>m+c.mcqs.length,0),0);
 const chooseSubject=(id:string)=>{const s=subjects.find(x=>x.id===id);if(!s)return;setActiveSubject(id);setActiveChapter(s.chapters[0]?.id||'');setTab('Lesson');setMobileNav(false);};
 const chooseChapter=(id:string)=>{setActiveChapter(id);setTab('Lesson');};
 const saveNote=()=>{if(!noteText.trim())return;const next=[{id:Date.now().toString(),subject:subject.name,chapter:chapter.title,body:noteText.trim(),updated:new Date().toLocaleString()},...notes];setNotes(next);localStorage.setItem('sscee-notes',JSON.stringify(next));setNoteText('');};
 const deleteNote=(id:string)=>{const next=notes.filter(n=>n.id!==id);setNotes(next);localStorage.setItem('sscee-notes',JSON.stringify(next));};
 const sendChat=async()=>{if(!chatInput.trim()||chatBusy)return;const question=chatInput.trim();setChatInput('');const next=[...chat,{role:'user' as const,text:question}];setChat(next);setChatBusy(true);try{const endpoint=import.meta.env.VITE_AI_API_URL;if(!endpoint)throw new Error('AI service is not configured. Add VITE_AI_API_URL on the hosting service.');const res=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({messages:next,subject:subject.name,chapter:chapter.title})});if(!res.ok)throw new Error('Tutor service error. Please try again.');const data=await res.json();setChat([...next,{role:'assistant',text:data.reply||data.message||'No answer was returned.'}]);}catch(e){setChat([...next,{role:'assistant',text:e instanceof Error?e.message:'Could not reach the tutor service.'}]);}finally{setChatBusy(false);}};
 return <div className={dark?'app':'app light'}>
  <aside className={mobileNav?'sidebar open':'sidebar'}>
   <div className="brand"><div className="brand-icon"><BookOpen size={24}/></div><div><b>StudySphere</b><small>CEE PREP</small></div><button className="mobile-close" onClick={()=>setMobileNav(false)}><X/></button></div>
   <div className="nav-label">WORKSPACE</div>
   <button className="nav-item active" onClick={()=>setTab('Lesson')}><Home size={17}/>Dashboard</button>
   <button className="nav-item" onClick={()=>document.getElementById('subjects')?.scrollIntoView({behavior:'smooth'})}><BookOpen size={17}/>Subjects</button>
   <button className="nav-item" onClick={()=>setTab('Practice')}><Brain size={17}/>Practice MCQs</button>
   <button className="nav-item" onClick={()=>setTab('Notes')}><StickyNote size={17}/>My notes</button>
   <button className="nav-item" onClick={()=>setTab('Tutor')}><MessageCircle size={17}/>AI tutor</button>
   <button className="nav-item" onClick={()=>setTab('Progress')}><Target size={17}/>Progress</button>
   <div className="sidebar-bottom"><div className="exam-card"><GraduationCap size={22}/><b>MECEE-BL</b><span>Learn smart. Practice deeply. Aim high.</span><div className="exam-mini"><span>200 questions</span><span>3 hours</span></div></div><small className="version">MEC syllabus • Third revision 2026</small></div>
  </aside>
  <main className="main">
   <header className="topbar"><button className="menu-btn" onClick={()=>setMobileNav(true)}><Menu/></button><div className="searchbox"><Search size={17}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search chapters, subjects and concepts..."/>{query&&<button onClick={()=>setQuery('')}>Clear</button>}{query&&<div className="search-results">{filtered.slice(0,7).map(c=><button key={c.subjectId+c.id} onClick={()=>{setActiveSubject(c.subjectId);setActiveChapter(c.id);setQuery('');setTab('Lesson');}}><span>{c.subject}</span><b>{c.title}</b></button>)}{filtered.length===0&&<p>No matching chapter found.</p>}</div>}</div><div className="top-actions"><button className="icon-btn" onClick={()=>setDark(!dark)} title="Toggle theme">{dark?<Sun size={18}/>:<Moon size={18}/>}</button><div className="avatar">S</div></div></header>
   <section className="welcome"><div><div className="eyebrow"><Sparkles size={14}/> YOUR MEDICAL ENTRANCE STUDY SPACE</div><h1>Learn. Explore. <span>Excel.</span></h1><p>Clear explanations from the basics to CEE-level mastery.</p><div className="welcome-tags"><span>Official MEC syllabus</span><span>Detailed lessons</span><span>Explained MCQs</span></div></div><div className="welcome-art"><div className="orbit o1"></div><div className="orbit o2"></div><div className="hero-symbol">✦</div><div className="hero-caption">KNOWLEDGE BUILDS CONFIDENCE</div></div></section>
   <section className="stats"><div className="stat"><div className="stat-icon purple"><BookOpen/></div><div><b>5</b><span>Exam sections</span></div></div><div className="stat"><div className="stat-icon cyan"><ClipboardList/></div><div><b>200</b><span>Exam questions</span></div></div><div className="stat"><div className="stat-icon orange"><Target/></div><div><b>3 hrs</b><span>Exam duration</span></div></div><div className="stat"><div className="stat-icon green"><CheckCircle2/></div><div><b>−0.25</b><span>Wrong answer penalty</span></div></div></section>
   <section className="section-head" id="subjects"><div><div className="eyebrow">YOUR CURRICULUM</div><h2>Explore subjects</h2><p>Choose a subject to open its chapters and start learning.</p></div><span className="section-meta">200-question blueprint</span></section>
   <section className="subject-grid">{subjects.map(s=>{const Icon=icons[s.id]||BookOpen;return <button key={s.id} className={'subject-card '+(activeSubject===s.id?'chosen':'')} onClick={()=>chooseSubject(s.id)} style={{'--subject':s.color} as React.CSSProperties}><div className="subject-icon"><Icon size={24}/></div><div className="subject-copy"><b>{s.name}</b><span>{s.count} syllabus units • {s.weight} questions</span></div><ChevronRight size={18}/></button>;})}</section>
   <section className="learning-layout">
    <div className="chapter-panel"><div className="panel-title"><div><div className="eyebrow">STUDY LIBRARY</div><h3>{subject.name}</h3></div><span className="unit-count">{subject.weight} Qs</span></div>{subject.chapters.map((c,i)=><button key={c.id} onClick={()=>chooseChapter(c.id)} className={'chapter-link '+(chapter.id===c.id?'selected':'')}><span className="chapter-number">{String(i+1).padStart(2,'0')}</span><span>{c.title}</span><ChevronRight size={15}/></button>)}</div>
    <div className="lesson-panel">
     <div className="lesson-top"><div className="crumb">Subjects <ChevronRight size={13}/> {subject.name} <ChevronRight size={13}/> {chapter.title}</div><div className="lesson-meta"><span><Clock3 size={14}/>{chapter.duration}</span><span><ClipboardList size={14}/>{chapter.mcqs.length} practice questions</span></div></div>
     <div className="chapter-hero"><div><div className="eyebrow">CHAPTER {subject.chapters.findIndex(c=>c.id===chapter.id)+1}</div><h2>{chapter.title}</h2><p>{chapter.subtitle}</p></div><div className="chapter-emblem">{subject.icon}</div></div>
     <div className="tabs">{['Lesson','Diagrams & 3D','Key Facts','Practice','Summary','My Notes','AI Tutor','Progress'].map(t=><button key={t} onClick={()=>setTab(t==='My Notes'?'Notes':t==='AI Tutor'?'Tutor':t)} className={tab===(t==='My Notes'?'Notes':t==='AI Tutor'?'Tutor':t)?'tab active-tab':'tab'}>{t}</button>)}</div>
     {tab==='Lesson'&&<div className="lesson-content"><div className="learning-note"><Sparkles size={17}/><p><b>Start from the basics.</b> Read each explanation slowly. Learn the idea first, then memorize the key terms and equations.</p></div>{chapter.sections.map((sec,i)=><article className="lesson-section" key={sec.heading}><h3><span>{i+1}</span>{sec.heading}</h3><p>{sec.body}</p>{sec.bullets&&<ul>{sec.bullets.map(b=><li key={b}>{b}</li>)}</ul>}</article>)}<div className="complete-note"><CheckCircle2 size={18}/>You have reached the end of this lesson. Review the key facts and attempt the MCQs.</div><button className="primary-btn" onClick={()=>setTab('Practice')}>Practice this chapter <ChevronRight size={17}/></button></div>}
     {tab==='Diagrams & 3D'&&<div className="lesson-content"><VisualLab subject={subject.name} chapter={chapter.title}/></div>}
     {tab==='Key Facts'&&<div className="lesson-content"><h3>Key facts to remember</h3><ul className="fact-list">{chapter.facts.map((f,i)=><li key={i}>{f}</li>)}</ul></div>}
     {tab==='Summary'&&<div className="lesson-content"><h3>Chapter revision summary</h3>{chapter.sections.map((s,i)=><article className="lesson-section" key={s.heading}><h3>{i+1}. {s.heading}</h3><p>{s.body}</p></article>)}<h3>Quick recall</h3><ul className="fact-list">{chapter.facts.map((f,i)=><li key={i}>{f}</li>)}</ul></div>}
     {tab==='Practice'&&<div className="lesson-content"><div className="practice-head"><h3>Chapter MCQs</h3><p>Select one answer. Submit to see the explanation.</p></div>{chapter.mcqs.map((q,i)=>{const key=chapter.id+'-'+i;return <article className="question-card" key={key}><h3>Q{i+1}. {q.q}</h3><div className="option-list">{q.options.map((o,j)=><button key={j} className={'option '+(selected[key]===j?'chosen-option':'')+(revealed[key]&&j===q.answer?' correct-option':'')+(revealed[key]&&selected[key]===j&&j!==q.answer?' wrong-option':'')} onClick={()=>{if(!revealed[key])setSelected(v=>({...v,[key]:j}));}}>{String.fromCharCode(65+j)}. {o}</button>)}</div><button className="primary-btn" disabled={selected[key]===undefined} onClick={()=>setRevealed(v=>({...v,[key]:true}))}>Check answer</button>{revealed[key]&&<p className="answer-explanation"><b>{selected[key]===q.answer?'Correct!':'Not quite.'}</b> {q.explanation}</p>}</article>;})}</div>}
     {tab==='Notes'&&<div className="lesson-content"><h3>My chapter notes</h3><p>Notes are saved in this browser on this device.</p><textarea className="note-editor" value={noteText} onChange={e=>setNoteText(e.target.value)} placeholder="Write your important points, formulas or questions..."/><button className="primary-btn" onClick={saveNote} disabled={!noteText.trim()}>Save note</button><div className="saved-notes">{notes.map(n=><article className="note-card" key={n.id}><div><b>{n.chapter}</b><small>{n.subject} • {n.updated}</small></div><p>{n.body}</p><button className="icon-btn" onClick={()=>deleteNote(n.id)} aria-label="Delete note"><Trash2 size={16}/></button></article>)}{notes.length===0&&<p>No saved notes yet.</p>}</div></div>}
     {tab==='Tutor'&&<div className="lesson-content"><h3><MessageCircle size={19}/> AI chapter tutor</h3><p>Ask a question about {chapter.title}. Live generated replies require a configured AI backend.</p><div className="chat-window">{chat.map((m,i)=><div className={'chat-message '+m.role} key={i}><b>{m.role==='user'?'You':'Tutor'}</b><p>{m.text}</p></div>)}{chatBusy&&<p>Thinking…</p>}</div><form className="chat-form" onSubmit={e=>{e.preventDefault();void sendChat();}}><input value={chatInput} onChange={e=>setChatInput(e.target.value)} placeholder="Ask a chapter question..." /><button className="primary-btn" type="submit" disabled={!chatInput.trim()||chatBusy}>Send</button></form></div>}
     {tab==='Progress'&&<div className="lesson-content"><h3>Study progress</h3><p>Answered {Object.keys(revealed).length} of {totalQuestions} available practice questions in this browser session.</p><div className="progress-track"><div style={{width:totalQuestions?Math.min(100,Object.keys(revealed).length/totalQuestions*100)+'%':'0%'}}/></div><p>{notes.length} notes saved on this device.</p></div>}
    </div>
   </section>
   <footer className="footer">StudySphere CEE • Learning support for MECEE-BL • Verify syllabus updates with MEC.</footer>
  </main>
 </div>;
}
