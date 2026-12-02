// Shared photo handling for all forms.
// HEIC/HEIF (iPhone photos) can only be decoded natively by Safari, so they are
// converted to JPEG with heic-to (lazy-loaded, ~800 KB gzip, only when needed).

export const IMAGE_ACCEPT="image/*,.heic,.heif";

export const isHeicFile=f=>/\.(heic|heif)$/i.test(f.name||"")||/^image\/hei[cf]/i.test(f.type||"");

const readAsDataUrl=blob=>new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(r.result);r.onerror=()=>rej(r.error);r.readAsDataURL(blob);});
const loadImage=src=>new Promise((res,rej)=>{const img=new Image();img.onload=()=>res(img);img.onerror=()=>rej(new Error("Image could not be decoded"));img.src=src;});

async function toDecodableBlob(file){
    if(!isHeicFile(file)) return file;
    const {heicTo}=await import("heic-to");
    return heicTo({blob:file,type:"image/jpeg",quality:0.9});
}

/**
 * Turn an uploaded image file into a data URL.
 * compress=true  → resized to fit maxSize and re-encoded as JPEG (photos).
 * compress=false → original bytes kept (e.g. signatures with transparency); HEIC still becomes JPEG.
 */
export async function fileToDataUrl(file,{compress=true,maxSize=1200,quality=0.7}={}){
    const blob=await toDecodableBlob(file);
    if(!compress){
        const dataUrl=await readAsDataUrl(blob);
        await loadImage(dataUrl); // fail loudly instead of showing a blank image
        return dataUrl;
    }
    const url=URL.createObjectURL(blob);
    try{
        const img=await loadImage(url);
        let w=img.naturalWidth,h=img.naturalHeight;
        if(w>maxSize||h>maxSize){if(w>h){h=Math.round(h*maxSize/w);w=maxSize}else{w=Math.round(w*maxSize/h);h=maxSize}}
        const canvas=document.createElement("canvas");canvas.width=w;canvas.height=h;
        canvas.getContext("2d").drawImage(img,0,0,w,h);
        return canvas.toDataURL("image/jpeg",quality);
    }finally{URL.revokeObjectURL(url);}
}

/**
 * Process files one by one (keeps selection order, limits memory) and call
 * onImage(dataUrl,file) for each success. onProgress(delta) lets a page show
 * a "processing" counter. Failures are reported in a single alert.
 */
export async function processImageFiles(files,onImage,{onProgress,...opts}={}){
    const list=Array.from(files||[]);
    onProgress?.(list.length);
    const failed=[];
    for(const file of list){
        try{onImage(await fileToDataUrl(file,opts),file);}
        catch(err){console.error("Image load failed:",file.name,err);failed.push(file.name);}
        finally{onProgress?.(-1);}
    }
    if(failed.length) alert(`Could not load ${failed.length} photo(s):\n${failed.join("\n")}`);
}

/** onChange handler for an <input type="file">: reads the files and resets the input. */
export const imageInputHandler=(onImage,opts)=>e=>{
    const files=Array.from(e.target.files||[]);e.target.value="";
    processImageFiles(files,onImage,opts);
};
