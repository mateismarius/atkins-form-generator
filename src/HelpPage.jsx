import { useState, useEffect } from "react";

function useDarkMode(){const [d,setD]=useState(()=>window.matchMedia?.("(prefers-color-scheme: dark)").matches??false);useEffect(()=>{const mq=window.matchMedia("(prefers-color-scheme: dark)");const h=e=>setD(e.matches);mq.addEventListener("change",h);return()=>mq.removeEventListener("change",h);},[]);return d;}

function useTheme(){
    const dark=useDarkMode();
    return dark
        ?{bg:"#0f172a",card:"#1e293b",cardAlt:"#172032",border:"#334155",text:"#e2e8f0",muted:"#94a3b8",accent:"#3b82f6",warnBg:"#3b2f12",warnBorder:"#a16207",input:"#1e293b"}
        :{bg:"#f0f4f8",card:"#ffffff",cardAlt:"#f8fafc",border:"#e2e8f0",text:"#1e293b",muted:"#64748b",accent:"#2563eb",warnBg:"#fffbeb",warnBorder:"#f59e0b",input:"#ffffff"};
}

const SECTIONS=[
    {id:"start",title:"Quick start"},
    {id:"data",title:"Your data: reload & close"},
    {id:"drafts",title:"Save & load drafts (JSON)"},
    {id:"select",title:"Lists or your own text"},
    {id:"yesno",title:"Yes / No buttons"},
    {id:"format",title:"Text formatting"},
    {id:"photos",title:"Photos"},
    {id:"signatures",title:"Signatures"},
    {id:"generate",title:"Generate the report"},
    {id:"pdf",title:"Print / Save as PDF"},
    {id:"trouble",title:"Problems & fixes"},
];

// ─── Small visual mock-ups of the real controls ───
function Btn({children,bg,color="#fff",border,t}){
    return <span style={{display:"inline-block",padding:"4px 12px",borderRadius:7,fontSize:12,fontWeight:700,backgroundColor:bg||t.accent,color,border:border||"1px solid transparent",margin:"0 2px",whiteSpace:"nowrap",verticalAlign:"middle"}}>{children}</span>;
}
function OutlineBtn({children,t}){return <Btn t={t} bg={t.input} color={t.text} border={`1px solid ${t.border}`}>{children}</Btn>;}
function Mock({t,children,caption}){
    return (
        <figure style={{margin:"12px 0",padding:14,borderRadius:10,border:`1px dashed ${t.border}`,backgroundColor:t.cardAlt}}>
            <div style={{display:"flex",flexWrap:"wrap",alignItems:"center",gap:8}}>{children}</div>
            {caption&&<figcaption style={{fontSize:11,color:t.muted,marginTop:8}}>{caption}</figcaption>}
        </figure>
    );
}
function Note({t,children}){
    return <div style={{margin:"12px 0",padding:"10px 14px",borderRadius:8,backgroundColor:t.warnBg,borderLeft:`4px solid ${t.warnBorder}`,fontSize:13,lineHeight:1.55}}>{children}</div>;
}
function Table({t,head,rows}){
    const cell={padding:"8px 10px",borderBottom:`1px solid ${t.border}`,fontSize:13,textAlign:"left",verticalAlign:"top"};
    return (
        <div style={{overflowX:"auto",margin:"10px 0"}}>
            <table style={{width:"100%",borderCollapse:"collapse"}}>
                <thead><tr>{head.map(h=><th key={h} style={{...cell,fontSize:11,textTransform:"uppercase",letterSpacing:"0.5px",color:t.muted}}>{h}</th>)}</tr></thead>
                <tbody>{rows.map((r,i)=><tr key={i}>{r.map((c,j)=><td key={j} style={{...cell,fontWeight:j===0?600:400}}>{c}</td>)}</tr>)}</tbody>
            </table>
        </div>
    );
}

function Section({id,t,children}){
    const s=SECTIONS.find(x=>x.id===id);
    return (
        <section id={id} style={{backgroundColor:t.card,border:`1px solid ${t.border}`,borderRadius:12,padding:"18px 20px",marginBottom:14,scrollMarginTop:80}}>
            <h2 style={{fontSize:17,fontWeight:800,margin:"0 0 10px"}}>{SECTIONS.indexOf(s)+1}. {s.title}</h2>
            {children}
        </section>
    );
}

export default function HelpPage({onBack}){
    const t=useTheme();
    const sectionStyle={backgroundColor:t.card,border:`1px solid ${t.border}`,borderRadius:12,padding:"18px 20px",marginBottom:14,scrollMarginTop:80};
    const p={fontSize:14,lineHeight:1.6,margin:"0 0 10px"};
    const list={fontSize:14,lineHeight:1.6,margin:"0 0 10px",paddingLeft:22};

    return (
        <div style={{minHeight:"100vh",backgroundColor:t.bg,color:t.text,fontFamily:"'Inter','Segoe UI',-apple-system,sans-serif",textAlign:"left"}}>
            <div style={{position:"sticky",top:0,zIndex:10,background:"linear-gradient(135deg,#0f172a,#1e293b)",padding:"14px 20px",display:"flex",alignItems:"center",gap:12,boxShadow:"0 4px 16px rgba(0,0,0,0.15)"}}>
                <button onClick={onBack} style={{padding:"6px 12px",borderRadius:8,border:"1px solid #475569",backgroundColor:"transparent",color:"#cbd5e1",cursor:"pointer",fontSize:12,fontWeight:600,fontFamily:"inherit"}}>← Menu</button>
                <div><div style={{fontSize:15,fontWeight:800,color:"#f1f5f9"}}>How to use the forms</div><div style={{fontSize:10,color:"#64748b",marginTop:2}}>Applies to every form in this app</div></div>
            </div>

            <div style={{maxWidth:820,margin:"0 auto",padding:"20px 16px 40px"}}>
                {/* Contents */}
                <nav style={{...sectionStyle,padding:"14px 16px"}}>
                    <div style={{fontSize:11,fontWeight:700,color:t.muted,textTransform:"uppercase",letterSpacing:"0.5px",marginBottom:8}}>Contents</div>
                    <div style={{display:"flex",flexWrap:"wrap",gap:6}}>
                        {SECTIONS.map((s,i)=>(
                            <a key={s.id} href={`#${s.id}`} onClick={e=>{e.preventDefault();document.getElementById(s.id)?.scrollIntoView({behavior:"smooth"});}}
                               style={{padding:"5px 10px",borderRadius:999,border:`1px solid ${t.border}`,fontSize:12,color:t.text,textDecoration:"none",backgroundColor:t.cardAlt}}>{i+1}. {s.title}</a>
                        ))}
                    </div>
                </nav>

                <Section t={t} id="start">
                    <ol style={list}>
                        <li>Pick a form on the main menu.</li>
                        <li>Fill it in from top to bottom.</li>
                        <li>Tap <Btn t={t}>Preview</Btn> (or <Btn t={t}>Generate Report</Btn>), check the notices, then <Btn t={t} bg="#059669">Print / Save PDF</Btn>.</li>
                        <li>Save the PDF and send it.</li>
                    </ol>
                    <Note t={t}><b>Save a draft before you leave the page.</b> The app does not keep your work on its own (see section 2).</Note>
                </Section>

                <Section t={t} id="data">
                    <p style={p}>The forms run only in your browser. Nothing is sent to a server and nothing is stored on the device. Your work lives in the open page until you save a draft.</p>
                    <Table t={t} head={["You do this","What happens to the form"]} rows={[
                        ["Reload / refresh the page","Emptied. Everything typed and every photo is lost."],
                        ["Close the tab or browser","Lost. There is no warning before closing."],
                        ["Tap ← Menu or the browser Back button","Lost. Opening the form again starts empty."],
                        ["Phone locks or you switch app for a long time","The browser may reload the page: treat it as lost."],
                        ["Preview, then ← Back","Kept. You can go back and forth freely."],
                        ["Save a draft, later Load it","Everything comes back, photos included."],
                    ]} />
                    <Note t={t}>On long shifts, tap <OutlineBtn t={t}>Save</OutlineBtn> every so often. One tap protects all your work.</Note>
                </Section>

                <Section t={t} id="drafts">
                    <p style={p}>A draft is a <b>.json</b> file with the whole form: every field, Yes/No answer, signature and photo.</p>
                    <Mock t={t} caption="Top bar of every form: Load on the left, Save next to it.">
                        <OutlineBtn t={t}>Load</OutlineBtn><OutlineBtn t={t}>Save</OutlineBtn><Btn t={t}>Preview</Btn>
                    </Mock>
                    <p style={{...p,fontWeight:700,marginBottom:4}}>Save</p>
                    <ol style={list}>
                        <li>Tap <OutlineBtn t={t}>Save</OutlineBtn> in the top bar or <OutlineBtn t={t}>Save Draft</OutlineBtn> at the bottom.</li>
                        <li>The file downloads: on a laptop to <b>Downloads</b>, on an iPhone to <b>Files › Downloads</b>, on Android to <b>Downloads</b>.</li>
                        <li>Each save makes a new file. Keep the newest one.</li>
                    </ol>
                    <p style={{...p,fontWeight:700,marginBottom:4}}>Load</p>
                    <ol style={list}>
                        <li>Open the <b>same form</b> the draft came from.</li>
                        <li>Tap <OutlineBtn t={t}>Load</OutlineBtn> and pick the .json file.</li>
                        <li>The form fills in. Whatever was on screen before is replaced.</li>
                    </ol>
                    <Table t={t} head={["Form","Draft file name"]} rows={[
                        ["PGI Inspection","PGI_<inspection no>_<date>.json"],
                        ["Nightshift Report","NightReport_<project>_<date>.json"],
                        ["Minor Works Report","MinorWorks_<WO number>_<date>.json"],
                        ["Maid Replacement Report","MAID_Replacement_Project_Report_<date>.json"],
                        ["Ladder Permit","LadderPermit_<date>.json"],
                        ["Above Ground Permit","AboveGroundPermit_<permit no>_<date>.json"],
                    ]} />
                    <p style={{...p,marginBottom:4}}>Good uses for a draft:</p>
                    <ul style={list}>
                        <li>Finish a report after a break, or on another device.</li>
                        <li>Hand over: send the .json file to a colleague (email, Teams). They load it in the same form.</li>
                        <li>Template: load yesterday's report, <b>change the date</b>, then update the rest.</li>
                    </ul>
                    <Note t={t}>Do not open and edit the .json file by hand. A damaged file shows "Invalid JSON" and nothing is loaded. Drafts with many photos can be several MB: send the PDF when you only need to share the result.</Note>
                </Section>

                <Section t={t} id="select">
                    <p style={p}>Many fields (author, site, company, project…) offer a list but also accept your own text.</p>
                    <Mock t={t} caption="List mode: pick an option, or tap ✎ to type your own.">
                        <span style={{display:"inline-flex",border:`1.5px solid ${t.border}`,borderRadius:8,overflow:"hidden",fontSize:13}}>
                            <span style={{padding:"7px 12px",minWidth:150,backgroundColor:t.input}}>— Select — ▾</span>
                            <span style={{padding:"7px 12px",backgroundColor:t.cardAlt,color:t.muted,borderLeft:`1px solid ${t.border}`}}>✎</span>
                        </span>
                    </Mock>
                    <Mock t={t} caption="Typing mode: write anything, or tap ▼ to go back to the list.">
                        <span style={{display:"inline-flex",border:`1.5px solid ${t.border}`,borderRadius:8,overflow:"hidden",fontSize:13}}>
                            <span style={{padding:"7px 12px",minWidth:150,backgroundColor:t.input}}>My own text|</span>
                            <span style={{padding:"7px 12px",backgroundColor:t.cardAlt,color:t.muted,borderLeft:`1px solid ${t.border}`}}>▼</span>
                        </span>
                    </Mock>
                    <ul style={list}>
                        <li>Tap <b>✎</b> when your value is not in the list.</li>
                        <li>Tap <b>▼</b> to return to the list. This <b>clears</b> what you typed.</li>
                        <li>A loaded draft with your own text opens in typing mode automatically.</li>
                    </ul>
                </Section>

                <Section t={t} id="yesno">
                    <Mock t={t} caption="Tap to choose; tap the same answer again to clear it.">
                        <span style={{fontSize:13,marginRight:6}}>Step Back carried out</span><Btn t={t} bg="#059669">Yes</Btn><OutlineBtn t={t}>No</OutlineBtn>
                        <span style={{width:18}} />
                        <span style={{fontSize:13,marginRight:6}}>Any H&amp;S issues</span><OutlineBtn t={t}>Yes</OutlineBtn><Btn t={t} bg="#059669">No</Btn>
                    </Mock>
                    <ul style={list}>
                        <li><b style={{color:"#059669"}}>Green</b> = good answer, <b style={{color:"#dc2626"}}>red</b> = needs attention.</li>
                        <li>For questions about problems (issues, incidents, damage, delays, defects), <b>Yes is red</b> and No is green.</li>
                        <li>Permits and inspections also have <Btn t={t} bg="#6b7280">N/A</Btn> (grey) for checks that do not apply.</li>
                        <li>An answer left empty is listed in the notices before the report is generated.</li>
                    </ul>
                </Section>

                <Section t={t} id="format">
                    <p style={p}>Activity and issue fields have a small toolbar for basic formatting. Other fields are plain text.</p>
                    <Mock t={t} caption="Select text and tap a button, or tap a button and start typing.">
                        <span style={{display:"inline-flex",gap:4,padding:"4px 6px",border:`1px solid ${t.border}`,borderRadius:8,backgroundColor:t.input,fontSize:12}}>
                            <b style={{padding:"2px 8px"}}>B</b><i style={{padding:"2px 8px",fontFamily:"Georgia,serif"}}>I</i><u style={{padding:"2px 8px"}}>U</u><span style={{padding:"2px 8px"}}>• List</span><span style={{padding:"2px 8px"}}>1. List</span>
                        </span>
                    </Mock>
                    <ul style={list}>
                        <li>Shortcuts on a keyboard: Ctrl+B bold, Ctrl+I italic, Ctrl+U underline.</li>
                        <li>Press <b>Enter twice</b> to end a list.</li>
                        <li>Pasted text (from Word, email, WhatsApp) arrives without formatting. Format it again with the toolbar.</li>
                        <li>The report shows the formatting exactly as you see it in the box.</li>
                    </ul>
                </Section>

                <Section t={t} id="photos">
                    <ol style={list}>
                        <li>Tap <Btn t={t}>+ Upload</Btn> and choose one or more photos (camera or gallery).</li>
                        <li>Wait while "Processing…" shows. iPhone photos (.HEIC) are converted automatically and take a few seconds each.</li>
                        <li>Type a caption under each photo.</li>
                        <li>Use the box under the caption to link the photo to part of the report.</li>
                    </ol>
                    <Mock t={t} caption="Each photo: arrows to reorder, ✕ to remove, caption, then the link box.">
                        <span style={{display:"inline-block",width:170,border:`1px solid ${t.border}`,borderRadius:8,overflow:"hidden",fontSize:11,backgroundColor:t.input}}>
                            <span style={{display:"flex",justifyContent:"flex-end",gap:3,alignItems:"flex-start",height:80,padding:4,background:"linear-gradient(135deg,#8a9bb0,#3d4a5c)"}}>
                                <span style={{background:"rgba(0,0,0,.6)",color:"#fff",borderRadius:4,padding:"0 5px"}}>←</span><span style={{background:"rgba(0,0,0,.6)",color:"#fff",borderRadius:4,padding:"0 5px"}}>→</span><span style={{background:"rgba(220,38,38,.85)",color:"#fff",borderRadius:4,padding:"0 5px"}}>✕</span>
                            </span>
                            <span style={{display:"block",padding:"5px 8px",borderTop:`1px solid ${t.border}`}}>Gate 12 – new reader</span>
                            <span style={{display:"block",padding:"5px 8px",borderTop:`1px solid ${t.border}`,color:t.muted}}>TEAM 1 ▾</span>
                        </span>
                    </Mock>
                    <Table t={t} head={["Form","A photo can be linked to","Where it appears in the report"]} rows={[
                        ["Maid Replacement","A team (TEAM 1, TEAM 2…)","Inside that team's section"],
                        ["Minor Works","A supplier","Inside that supplier's section"],
                        ["Nightshift","A work entry (supplier — area)","Photo pages titled with that entry"],
                        ["PGI Inspection","—","Photo pages at the end, in upload order"],
                        ["Above Ground Permit","Fixed slots: Scanner photo, Photo 1–3","Photo boxes on the permit"],
                    ]} />
                    <ul style={list}>
                        <li>Photos left on <b>General</b> go on their own pages at the end, 4 per page.</li>
                        <li>The link box only lists teams, suppliers or work entries that already exist. <b>Fill those in first</b>, then link the photos.</li>
                        <li>If you rename or delete a team, supplier or work entry, re-check the link box of its photos.</li>
                        <li>Photos are resized to keep drafts and PDFs small. If a photo cannot be read, a message names it: take a screenshot of it and upload that instead.</li>
                    </ul>
                </Section>

                <Section t={t} id="signatures">
                    <p style={p}>Permits and the PGI inspection have signature boxes.</p>
                    <Mock t={t}><OutlineBtn t={t}>✍ Draw</OutlineBtn><OutlineBtn t={t}>📷 Upload</OutlineBtn></Mock>
                    <ul style={list}>
                        <li><b>Draw:</b> sign with a finger or mouse, then tap <b>Done</b>. <b>Clear</b> starts again.</li>
                        <li><b>Upload:</b> pick a photo or scan of a signature. A white or transparent background looks best.</li>
                        <li>Signatures are saved in the draft file like everything else.</li>
                    </ul>
                </Section>

                <Section t={t} id="generate">
                    <ol style={list}>
                        <li>Tap <Btn t={t}>Preview</Btn> in the top bar (the Maid Replacement Report also has <Btn t={t}>Generate Report</Btn> at the bottom).</li>
                        <li>A <b>Review before generating</b> box lists anything missing or odd. (The PGI form goes straight to the preview.)</li>
                        <li>Tap <OutlineBtn t={t}>Go Back</OutlineBtn> to fix it, or <Btn t={t} bg="#f59e0b">Continue Anyway</Btn>.</li>
                        <li>Check the preview. Tap <OutlineBtn t={t}>← Back</OutlineBtn> to edit: nothing is lost.</li>
                    </ol>
                    <Mock t={t} caption="Notice colours in the review box.">
                        <Btn t={t} bg="#dc2626">⚠ Important – e.g. no engineers listed</Btn>
                        <Btn t={t} bg="#fbbf24" color="#1e293b">• Reminder – e.g. answer not selected</Btn>
                    </Mock>
                </Section>

                <Section t={t} id="pdf">
                    <ol style={list}>
                        <li>In the preview, tap <Btn t={t} bg="#059669">Print / Save PDF</Btn>. The report opens in a new tab with the print window.</li>
                        <li>Set the printer (<b>Destination</b>) to a PDF option, not a real printer:</li>
                    </ol>
                    <Table t={t} head={["Device / browser","Choose"]} rows={[
                        ["Chrome (laptop or Android)","Save as PDF"],
                        ["Edge / Windows","Microsoft Print to PDF (or Save as PDF)"],
                        ["Safari on Mac","PDF ▾ › Save as PDF (bottom-left)"],
                        ["iPhone / iPad","Print → Share button → Save to Files"],
                    ]} />
                    <ol start={3} style={list}>
                        <li>Settings: Paper <b>A4</b>, Layout <b>Portrait</b>, tick <b>Background graphics</b> (keeps the blue headers), untick <b>Headers and footers</b>.</li>
                        <li>Tap <b>Save</b>, pick a folder, and send that PDF.</li>
                    </ol>
                    <Note t={t}>Nothing happens when you tap Print / Save PDF? The browser blocked the new tab. Allow pop-ups for this site (the icon at the end of the address bar), then tap it again.</Note>
                </Section>

                <Section t={t} id="trouble">
                    <Table t={t} head={["Problem","Fix"]} rows={[
                        ["Form is empty after a reload","Load your last draft. Without a draft the work cannot be recovered."],
                        ["Print / Save PDF does nothing","Allow pop-ups for the site, then try again."],
                        ["PDF has no colours / blue headers","Tick Background graphics in the print settings."],
                        ["PDF cuts or shrinks the page","Paper A4, Portrait, margins Default, scale 100%."],
                        ["“Invalid JSON” on Load","The file is damaged or not a draft. Pick another saved draft."],
                        ["Loaded draft looks wrong / empty","It was saved from a different form. Open the matching form and load it there."],
                        ["Photo shows blank or fails","Wait for “Processing…” to finish. If it still fails, upload a screenshot of the photo."],
                        ["Photo is in the wrong section","Change the link box under the photo."],
                        ["Team / supplier missing from the photo link box","Add the team, supplier or work entry first."],
                    ]} />
                </Section>
            </div>
        </div>
    );
}
