import { useEffect, useRef, useState } from "react";
import { richToHtml, richToText } from "./richTextUtils";

// Basic rich text: bold, italic, underline, bullet and numbered lists.
// Values are stored as HTML strings. Old drafts with plain text still work:
// plain text is shown with its line breaks kept.

/** Read-only display of a rich text value (reports / print). */
export function RichText({value,fallback=null,style}){
    if(!richToText(value).trim()) return fallback;
    return <div style={{whiteSpace:"normal",textAlign:"left",...style}} dangerouslySetInnerHTML={{__html:richToHtml(value,{forPrint:true})}} />;
}

const EDITOR_CSS=`
.rte-area:empty::before{content:attr(data-placeholder);opacity:.5;pointer-events:none}
.rte-area ul,.rte-area ol{margin:2px 0;padding-left:22px}
.rte-area p{margin:0}
`;
let cssInjected=false;
function injectCss(){
    if(cssInjected||typeof document==="undefined") return;
    const s=document.createElement("style");s.textContent=EDITOR_CSS;document.head.appendChild(s);cssInjected=true;
}

const TOOLS=[
    {cmd:"bold",label:"B",title:"Bold (Ctrl+B)",style:{fontWeight:800}},
    {cmd:"italic",label:"I",title:"Italic (Ctrl+I)",style:{fontStyle:"italic",fontFamily:"Georgia,serif"}},
    {cmd:"underline",label:"U",title:"Underline (Ctrl+U)",style:{textDecoration:"underline"}},
    {cmd:"insertUnorderedList",label:"• List",title:"Bullet list"},
    {cmd:"insertOrderedList",label:"1. List",title:"Numbered list"},
];

// Chrome moves the caret to the start of the line when a list is toggled.
// Remember the caret's offset inside its own line and put it back afterwards.
const BLOCKS=new Set(["DIV","P","LI"]);
function lineOf(el,node){
    while(node&&node!==el){if(node.nodeType===1&&BLOCKS.has(node.tagName))return node;node=node.parentNode;}
    return el;
}
function getLineCaret(el){
    const sel=window.getSelection();
    if(!sel.rangeCount||!sel.isCollapsed||!el.contains(sel.anchorNode)) return null;
    const r=sel.getRangeAt(0);
    const line=lineOf(el,r.startContainer);
    const pre=document.createRange();pre.selectNodeContents(line);pre.setEnd(r.startContainer,r.startOffset);
    return pre.toString().length;
}
function setLineCaret(el,offset){
    const sel=window.getSelection();
    if(!sel.rangeCount||!el.contains(sel.anchorNode)) return;
    const line=lineOf(el,sel.anchorNode);
    const walker=document.createTreeWalker(line,NodeFilter.SHOW_TEXT);
    let pos=0,node;
    while((node=walker.nextNode())){
        const len=node.textContent.length;
        if(offset<=pos+len){const r=document.createRange();r.setStart(node,offset-pos);r.collapse(true);sel.removeAllRanges();sel.addRange(r);return;}
        pos+=len;
    }
}

/** Editable rich text field with a small toolbar. Drop-in replacement for a <textarea>. */
export function RichTextEditor({value,onChange,placeholder="",rows=3,t}){
    const ref=useRef(null);
    const lastEmitted=useRef(null);
    const [active,setActive]=useState({});
    injectCss();

    // Sync from outside (initial value, loaded draft) without moving the caret while typing.
    useEffect(()=>{
        if(!ref.current||value===lastEmitted.current) return;
        ref.current.innerHTML=richToHtml(value||"");
        lastEmitted.current=value;
    },[value]);

    const emit=()=>{
        const el=ref.current;if(!el) return;
        const empty=!el.textContent.trim()&&!el.querySelector("li");
        if(empty&&el.innerHTML!=="") el.innerHTML=""; // keep :empty placeholder working
        const html=empty?"":richToHtml(el.innerHTML);
        lastEmitted.current=html;
        onChange(html);
    };
    const refreshActive=()=>{
        const next={};
        TOOLS.forEach(({cmd})=>{try{next[cmd]=document.queryCommandState(cmd);}catch{next[cmd]=false;}});
        setActive(next);
    };
    const run=cmd=>{
        const el=ref.current;if(!el) return;
        el.focus();
                const isList=cmd.endsWith("List");
        const saved=isList?getLineCaret(el):null;
        document.execCommand(cmd,false,null);
        if(saved) setLineCaret(el,saved);
        emit();refreshActive();
    };
    const onPaste=e=>{
        // Paste as plain text so formatting from Word/Outlook doesn't leak in.
        e.preventDefault();
        document.execCommand("insertText",false,e.clipboardData.getData("text/plain"));
    };

    const lineHeight=20;
    return (
        <div style={{border:`1.5px solid ${t.border}`,borderRadius:8,backgroundColor:t.bgInput,overflow:"hidden",textAlign:"left"}}>
            <div style={{display:"flex",gap:2,padding:"4px 6px",borderBottom:`1px solid ${t.border}`,backgroundColor:t.bgCardAlt,flexWrap:"wrap"}}>
                {TOOLS.map(tool=>(
                    <button key={tool.cmd} type="button" title={tool.title}
                            onMouseDown={e=>{e.preventDefault();run(tool.cmd);}}
                            style={{minWidth:28,padding:"3px 8px",borderRadius:5,border:"none",cursor:"pointer",fontSize:12,fontFamily:"inherit",lineHeight:"16px",
                                backgroundColor:active[tool.cmd]?t.accent:"transparent",color:active[tool.cmd]?"#fff":t.text,...tool.style}}>
                        {tool.label}
                    </button>
                ))}
            </div>
            <div ref={ref} className="rte-area" contentEditable suppressContentEditableWarning
                 data-placeholder={placeholder}
                 onInput={emit} onBlur={emit} onPaste={onPaste}
                 onKeyUp={refreshActive} onMouseUp={refreshActive} onFocus={refreshActive}
                 style={{minHeight:rows*lineHeight,maxHeight:400,overflowY:"auto",padding:"8px 12px",fontSize:13,lineHeight:`${lineHeight}px`,outline:"none",color:t.text,fontFamily:"inherit",wordBreak:"break-word",resize:"vertical"}} />
        </div>
    );
}
