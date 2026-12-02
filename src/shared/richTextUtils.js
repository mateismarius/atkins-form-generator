// HTML helpers for the rich text fields (see RichText.jsx).
// Values are HTML strings; legacy plain text is supported.

const ALLOWED=new Set(["B","STRONG","I","EM","U","UL","OL","LI","BR","DIV","P"]);
const DROP=new Set(["SCRIPT","STYLE","TEMPLATE","IFRAME","OBJECT"]);
const LIST_STYLE="margin:2px 0;padding-left:20px";

const escapeHtml=s=>s.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
const looksLikeHtml=s=>/<\/?(b|strong|i|em|u|ul|ol|li|br|div|p)\b[^>]*>/i.test(s);

function cleanNode(node){
    [...node.childNodes].forEach(child=>{
        if(child.nodeType===Node.TEXT_NODE) return;
        if(child.nodeType!==Node.ELEMENT_NODE||DROP.has(child.tagName)){child.remove();return;}
        cleanNode(child);
        if(!ALLOWED.has(child.tagName)){child.replaceWith(...child.childNodes);return;}
        [...child.attributes].forEach(a=>child.removeAttribute(a.name));
    });
}

/** Sanitised HTML for a stored value (HTML or legacy plain text). */
export function richToHtml(value,{forPrint=false}={}){
    if(!value) return "";
    if(!looksLikeHtml(value)) return escapeHtml(value).replace(/\r?\n/g,"<br>");
    const doc=new DOMParser().parseFromString(`<div>${value}</div>`,"text/html");
    const root=doc.body.firstChild;
    cleanNode(root);
    if(forPrint){
        root.querySelectorAll("ul,ol").forEach(el=>el.setAttribute("style",LIST_STYLE));
        root.querySelectorAll("p").forEach(el=>el.setAttribute("style","margin:0"));
    }
    return root.innerHTML;
}

/** Plain text of a value, e.g. for "is it empty?" checks. */
export function richToText(value){
    if(!value) return "";
    if(!looksLikeHtml(value)) return value;
    return new DOMParser().parseFromString(value,"text/html").body.textContent||"";
}
