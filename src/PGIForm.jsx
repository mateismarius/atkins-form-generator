import { useState, useRef, useCallback, useEffect } from "react";
import { IMAGE_ACCEPT, imageInputHandler, processImageFiles } from "./shared/images";

function useDarkMode() {
    const [dark, setDark] = useState(() => window.matchMedia?.("(prefers-color-scheme: dark)").matches ?? false);
    useEffect(() => {
        const mq = window.matchMedia("(prefers-color-scheme: dark)");
        const handler = (e) => setDark(e.matches);
        mq.addEventListener("change", handler);
        return () => mq.removeEventListener("change", handler);
    }, []);
    return dark;
}

// ─── Mobile hook ───
function useMobile(breakpoint = 640) {
    const [mobile, setMobile] = useState(() => window.innerWidth < breakpoint);
    useEffect(() => {
        const handler = () => setMobile(window.innerWidth < breakpoint);
        window.addEventListener("resize", handler);
        return () => window.removeEventListener("resize", handler);
    }, [breakpoint]);
    return mobile;
}

// ─── Theme tokens ───
function useTheme() {
    const dark = useDarkMode();
    return dark ? {
        bg: "#0f172a", bgCard: "#1e293b", bgCardAlt: "#172032", bgInput: "#1e293b", bgHover: "#334155",
        border: "#334155", borderLight: "#475569", borderFocus: "#60a5fa",
        text: "#e2e8f0", textMuted: "#94a3b8", textDim: "#64748b",
        accent: "#3b82f6", accentGreen: "#10b981", accentRed: "#ef4444",
        yBg: "#064e3b", yBorder: "#059669", yText: "#6ee7b7",
        nBg: "#450a0a", nBorder: "#dc2626", nText: "#fca5a5",
        naBg: "#1e293b", naText: "#94a3b8",
        badgeBg: "#064e3b", badgeBorder: "#059669", badgeText: "#a7f3d0",
        presetBg: "#1e293b", presetHover: "#334155", presetActiveBg: "#064e3b",
        topBar: "linear-gradient(135deg,#0c1322,#162032)", topBarText: "#f1f5f9",
        sectionOpen: "#172032",
        statusY: "#059669", statusN: "#dc2626", statusNA: "#6b7280",
        btnBg: "#334155", btnText: "#e2e8f0", btnBorder: "#475569",
        selectBg: "#1e293b",
        progressBg: "#334155", progressTrack: "#475569",
    } : {
        bg: "#f8fafc", bgCard: "#ffffff", bgCardAlt: "#fafbfc", bgInput: "#ffffff", bgHover: "#f8fafc",
        border: "#e2e8f0", borderLight: "#f1f5f9", borderFocus: "#3b82f6",
        text: "#1e293b", textMuted: "#64748b", textDim: "#94a3b8",
        accent: "#2563eb", accentGreen: "#059669", accentRed: "#dc2626",
        yBg: "#f0fdf4", yBorder: "#86efac", yText: "#166534",
        nBg: "#fff5f5", nBorder: "#fca5a5", nText: "#991b1b",
        naBg: "#f9fafb", naText: "#6b7280",
        badgeBg: "#f0fdf4", badgeBorder: "#bbf7d0", badgeText: "#166534",
        presetBg: "#ffffff", presetHover: "#f8fafc", presetActiveBg: "#f0fdf4",
        topBar: "linear-gradient(135deg,#0f172a,#1e293b)", topBarText: "#f1f5f9",
        sectionOpen: "#f8fafc",
        statusY: "#059669", statusN: "#dc2626", statusNA: "#6b7280",
        btnBg: "#ffffff", btnText: "#374151", btnBorder: "#d1d5db",
        selectBg: "#ffffff",
        progressBg: "#334155", progressTrack: "#475569",
    };
}

const HEADER_OPTIONS = {
    project: [
        "T2A Security Programme - Phase 6",
        "T2A CSA",
        "T2 Baggage Project",
        "T5 Refurbishment Works"
    ],
    activity: [
        "Installation of CCTV assets including testing",
        "Running in Cat6 cabling to service trench and terminations within SCR",
        "Installation of Access Control equipment",
        "Cable containment installation",
        "Equipment decommissioning and removal",
        "Testing and commissioning",
        "General site inspection"
    ],
    location: [
        "T2A ",
        "T2A CSA",
        "T2A Fast Track",
        "T2A Departures",
        "T2A Arrivals",
        "T2A Back of House",
        "T2A SCR (Security Control Room)",
        "T5 Main Terminal"
    ],
    client: ["HAL / Mace","HAL","Mace","AtkinsRéalis"],
    representative: [
        "Benny Bance",
        "Sean O'Connor",
        "Dan Sandu",
        "Mirel Caba",
        "Sandel Dumitrascu",
        "Catalin Popa"
    ],
    inspectionBy: [
        "Peter Murphy",
        "Fred Tebebenham",
        "Godwin Mat",
        "Jacob McBalla",
        "Marius Matei",
        "Tim Finch"],
    contractor: [
        "Computacenter",
        "Maber",
        "Contour",
        "Sword Services",
        "Projective Consulting"
    ]
};

const YES_COMMENTS = {
    "0.01":["None advised.","All previous actions closed out.","Previous actions reviewed and addressed.","Actions from last PGI reviewed and signed off.","No outstanding actions from previous inspections."],
    "1.01":["PPE was being worn with HAL Airside Passes. CSCS Cards were all checked and valid.","All ID and competence cards checked and in date.","Airside passes and CSCS cards verified.","All operatives carrying valid CSCS cards and HAL Airside Passes.","Company ID badges displayed. CSCS and Airside Passes all in date.","Competence cards checked for all trades on site. All valid."],
    "1.02":["Updated revision of Method Statement held by supervisor on site and signed on by all engineers. Checked.","Method statement available on site and briefed to team.","Latest revision of RAMS held by Supervisor. Checked.","Current RAMS on site, signed by all operatives. Reviewed and suitable.","Method Statement reviewed and appropriate for works being undertaken.","Supervisor holding latest revision. All personnel signed on."],
    "1.03":["Works being carried out detailed within latest revision of RAMS. Checked.","Risk assessments cover all activities. Controls suitable and sufficient.","RAMS reviewed - all controls implemented.","Dynamic risk assessments being carried out alongside generic RAMS.","All activities observed are covered within current RAMS. Controls adequate.","Risk assessments reviewed for night shift operations. All controls in place."],
    "1.04":["Site team signed on to latest revision of RAMS, held by Supervisor. Checked.","Briefing records available and up to date.","All operatives signed onto RAMS. NABs briefing record checked.","RAMS briefing attendance sheet checked - all personnel signed.","Nightly briefing records maintained by Supervisor. All team members signed on.","Toolbox talk records also available. Briefing register up to date."],
    "1.05":["Provided by Mace. WAN activation confirmed nightly to CC Supervisor and AR CM.","All permits in place and valid.","Permits checked and verified with Mace.","Hot work permit in place and conditions met.","All required permits obtained before works commenced.","Permit to work system managed by Mace. Verified active for tonight's scope.","Confined space permit checked where applicable. All conditions met."],
    "2.01":["Pop-Up in use at time of inspection.","Scaffold / podium in use and inspected.","Access equipment in use, tagged and in date.","Ladders in use - inspected and suitable.","MEWP / scissor lift in use. Operator trained and certified.","Step ladders in use. Correct height for task. Class 1 industrial.","Zarges tower in use. Erected by competent person. Tag on.","Mobile scaffold inspected and tagged. Guard rails in place."],
    "2.02":["Barriers in place around access equipment.","Exclusion zones established below work at height.","Netting / barriers in place to protect from falling materials.","Chapter 8 barriers deployed around work area.","Heras fencing around overhead works area.","Operatives using tool lanyards to prevent dropped objects.","Hard hats being worn in areas below overhead works."],
    "2.03":["No Lifting Operations being undertaken.","Lifting plan in place. Equipment inspected and in date.","Lift supervisor appointed. All equipment within test dates.","Minor lifting operations using suitable SWL rated equipment."],
    "2.04":["Awareness of 'Live' services in site footprint with protection placed over and signage displayed.","Services identified and marked. Protection in place.","CAT scan completed. Services identified and protected.","Live services clearly marked on floor/walls. Protection boards in place.","Service drawings reviewed before works. All services located and protected.","Warning signage present at all locations with live services.","Utility drawings available on site. No conflict with current works."],
    "2.05":["None currently.","Manual handling being undertaken with correct technique.","Mechanical aids in use where required.","Trolleys and sack trucks used for material movement.","Team lifting observed for heavier items. Good technique.","Manual handling assessments completed for heavy/bulky items."],
    "2.06":["Not applicable to these works.","COSHH assessments in place. Materials stored correctly.","All containers secured and labelled.","COSHH data sheets available on site for all substances in use.","Minimal COSHH substances in use. All correctly stored and labelled."],
    "2.07":["Not in use. Hand tools only being used.","Electrical equipment PAT tested and in date.","RCD protection in use.","All power tools PAT tested with valid labels.","110V transformer in use with RCD protection.","Battery-powered tools only being used."],
    "2.08":["Not in use. Hand tools only being used.","All portable appliances tested and in date.","PAT test labels checked and valid.","All electrical equipment within PAT test dates.","Battery tools and chargers all tested and labelled.","Extension leads checked - PAT tested and in date."],
    "2.09":["All in good working order. Suitable & checked.","Tools inspected and in good condition.","Hand tools suitable for task and well maintained.","Crimping tools calibrated and within date.","Cable cutters, strippers and hand tools all in good condition.","All tools inspected before use. No defects noted."],
    "2.10":["Not applicable to these works.","Vibration risk assessment in place. Exposure monitored.","HAV assessment completed.","No vibration-generating tools in use.","Vibration exposure monitored through HAVS assessment."],
    "2.11":["Works within the main Terminal and site is fully hoarded off and secure.","Boundary fencing intact. Access gates secure.","Site perimeter checked and secure.","Hoarding panels secure and intact around work area.","Access controlled via Mace gate security. All personnel signed in.","Site fully enclosed with hoarding. No unauthorised access possible.","Temporary hoarding checked - stable, secure, and correctly positioned."],
    "2.12":["Site Safety Notice Boards are on site displaying all relevant information.","Safety signage displayed throughout worksite.","All required signs and notices in place.","H&S notice board updated with current project information.","Warning signs, mandatory PPE signs, and fire exits all clearly displayed.","Prohibition and mandatory signage displayed at site entrance.","Site rules clearly posted. Emergency information visible."],
    "2.13":["Provided by Mace. LSS permit activations confirmed nightly to CC Supervisor and AR CM.","LSS isolations in place and confirmed.","Sprinkler system isolations in place with Target Fire. Confirmed.","Fire alarm and sprinkler isolations managed by Mace and Target Fire.","LSS isolation permits checked and signed. Reinstatement times confirmed.","All life safety system isolations logged and acknowledged by all parties.","Smoke detector isolations in place for dust-generating works. Target Fire informed."],
    "3.01":["Toilets available within Terminal Building. Contractors facilities also available. Sufficient and clean.","Welfare facilities adequate and maintained.","Toilets and welfare suitable. Facilities clean.","Welfare at Boiler House and KAD Buildings available and clean.","Drinking water, hand washing, and toilet facilities all accessible.","Welfare facilities checked - clean, stocked, and suitable for number of operatives."],
    "3.02":["Site team all inducted by Mace and aware of emergency arrangements. Also detailed within RAMS.","Emergency procedures briefed to all operatives.","Emergency arrangements defined in RAMS and site induction.","Emergency evacuation plan displayed on site notice board.","All personnel inducted and aware of assembly point locations.","Emergency arrangements reviewed as part of nightly briefing."],
    "3.03":["First Aider amongst site team. First aid kits available within Mace sites.","First aid provision suitable and sufficient.","Trained first aider on site. Kits checked and stocked.","AtkinsRéalis CM also First Aid trained and present on site.","First aid kits inspected - fully stocked and within date.","Nearest first aid point identified and communicated to team.","Multiple first aiders available across night shift teams."],
    "3.04":["All operatives were observed wearing 5 Points PPE at time of site inspection.","Full PPE being worn by all operatives.","PPE compliance observed - zero tolerance enforced.","Mace zero tolerance PPE policy being adhered to across all sites.","All 5 Points PPE worn correctly. No non-compliance observed.","PPE standards reinforced during nightly briefing. All compliant."],
    "3.04a":["Hard hats worn by all operatives.","Checked and compliant.","All hard hats in good condition with chin straps available."],
    "3.04b":["Hi-vis vests/jackets worn by all operatives.","Checked and compliant.","Hi-vis vests/jackets clean and reflective strips visible."],
    "3.04c":["Safety glasses worn by all operatives.","Checked and compliant.","Safety glasses worn. Prescription safety glasses where required."],
    "3.04d":["Correct gloves for task being worn.","Checked and compliant.","Cut-resistant gloves used for cable pulling. Suitable for task."],
    "3.04e":["Safety footwear worn by all operatives.","Checked and compliant.","Steel toe-cap boots worn by all. Good condition."],
    "3.04f":["No task-specific PPE required.","Task-specific PPE in use where required.","Hearing protection used where noise levels require.","Dust masks available and used during dusty operations.","Face shields used during specific operations."],
    "4.01":["Site team all inducted and aware of emergency procedures.","All staff aware of evacuation procedure and assembly point.","Covered in Mace induction and RAMS.","Emergency procedures reviewed during nightly briefing.","All operatives know location of nearest fire exit and assembly point.","Evacuation drill procedures understood by all team members."],
    "4.02":["Site team all inducted and aware of emergency phone numbers.","Emergency contact details displayed and briefed.","Detailed within RAMS and Mace Site Induction.","Emergency numbers displayed on site notice boards and in RAMS.","All operatives carry emergency contact card.","999/HAL Emergency number known by all team members."],
    "4.03":["Fire points available within Mace sites and throughout Terminal facilities.","Fire points accessible in vicinity of worksite.","Fire extinguishers available and accessible.","Nearest fire point identified and communicated to team.","Fire extinguisher locations checked - all accessible and unobstructed.","Fire extinguishers within test dates. Signage clear."],
    "4.04":["Good access and egress with clear routes available.","Escape routes clear and unobstructed.","All routes checked and clear.","All escape routes inspected. No obstructions found.","Emergency exit routes clearly marked and free from materials/debris.","Escape route lighting working and adequate."],
    "4.05":["Emergency Exits clearly signed throughout site and Terminal building.","Escape route signage clear and visible.","Exit signs posted and illuminated.","All emergency exit signs illuminated and visible.","Directional signage leading to exits checked and confirmed.","No temporary works obstructing emergency exit signage."],
    "5.01":["Housekeeping within the site remains to a good standard.","Site free of excessive dust.","Good housekeeping maintained.","Dust suppression measures in place where required.","Work areas cleaned during and after operations.","No excessive dust or debris observed. Good standard maintained."],
    "5.02":["Lighting levels are good throughout. Temporary lighting installed within Mace sites.","Lighting adequate for all work areas.","Good lighting levels throughout.","Temporary task lighting in place for detailed work.","All work areas well lit. No dark spots identified.","Emergency lighting tested and operational."],
    "5.03":["Housekeeping across sites remains to a good standard. Stores well maintained.","Site tidy and well organised.","Storage areas maintained and tidy.","Materials stored neatly and away from walkways.","Waste segregated correctly. Skips not overfilled.","Cable drums, fixings, and tools all stored tidily when not in use.","Work area left clean and tidy at end of shift."],
    "6.01":["Working in line with AtkinsRéalis and HAL standards. Reports & photos provided nightly.","Equipment installed to agreed standards.","Installation quality checked and acceptable.","Installation quality meets HAL specification requirements.","Works inspected and compliant with design drawings.","All installations documented with photographic evidence.","Quality checks completed by supervisor before sign-off."],
    "6.02":["Ongoing as part of works. Reports sent to AR Project Team nightly.","Checklists available and correctly completed.","Documentation up to date and complete.","Nightly reports compiled with photos and submitted to AR Project Team.","Installation checklists being completed as works progress.","All QA documentation maintained and available for review.","Test results recorded and filed correctly."],
    "7.01":["None currently.","No additional recommendations at this time.","No recommendations - team working safely and to good standard.","All recommendations from previous inspections have been implemented."]
};

const NA_COMMENTS = {
    "0.01":["None advised.","No previous actions to review.","First inspection - no prior actions."],
    "1.01":["Not applicable.","No operatives on site at time of inspection."],
    "1.02":["Not applicable.","Method statement not required for current activities."],
    "1.03":["Not applicable.","No active works at time of inspection."],
    "1.04":["Not applicable.","No briefing required for current activities."],
    "1.05":["No permits required for current works.","Works do not require hot work, confined space or HV permits."],
    "2.01":["No scaffold, access equipment or ladders in use.","Works at ground level only.","No work at height being undertaken."],
    "2.02":["No overhead works being carried out.","No risk of falling materials.","Works at ground level only."],
    "2.03":["No Lifting Operations being undertaken.","No lifting equipment on site.","No mechanical lifting required for current scope."],
    "2.04":["No live services in the work area.","No services affected by current works."],
    "2.05":["None currently.","No manual or mechanised handling taking place.","No heavy materials being moved."],
    "2.06":["Not applicable to these works.","No COSHH substances in use.","No hazardous materials on site."],
    "2.07":["Not in use. Hand tools only being used.","No electrical plant on site.","Battery-powered tools only."],
    "2.08":["Not in use. Hand tools only being used.","No portable electrical appliances in use.","Battery tools only - no mains-powered appliances."],
    "2.09":["Not applicable.","No small tools in use at time of inspection."],
    "2.10":["Not applicable to these works.","No vibration-generating equipment in use.","No tools generating HAV in use."],
    "2.11":["Not applicable.","Works not near site boundary or access gates."],
    "2.12":["Not applicable.","Signage not required for current activities.","Covered under Mace site management."],
    "2.13":["No LSS isolations required for current works.","Works do not impact life safety systems.","No fire alarm or sprinkler isolations needed."],
    "3.01":["Not applicable.","Welfare not assessed during this inspection."],
    "3.02":["Not applicable.","Emergency arrangements not assessed during this inspection."],
    "3.03":["Not applicable.","First aid not assessed during this inspection."],
    "3.04":["Not applicable.","PPE assessment not carried out during this inspection."],
    "3.04a":["Not applicable.","Hard hat not required in current work area."],
    "3.04b":["Not applicable.","Hi-vis not required in current work area."],
    "3.04c":["Not applicable.","Safety glasses not required for current task."],
    "3.04d":["Not applicable.","Gloves not required for current task."],
    "3.04e":["Not applicable.","Safety footwear not assessed."],
    "3.04f":["Not applicable.","No task-specific PPE required beyond 5 Points.","Standard 5 Points PPE sufficient for all tasks."],
    "4.01":["Not applicable.","Evacuation procedures not assessed during this inspection."],
    "4.02":["Not applicable.","Alarm procedures not assessed during this inspection."],
    "4.03":["Not applicable.","Fire points not in immediate vicinity but accessible within terminal."],
    "4.04":["Not applicable.","Firefighting equipment not assessed during this inspection.","Managed by Wilson James - not inspected."],
    "4.05":["Not applicable.","Escape route signage not assessed during this inspection."],
    "5.01":["Not applicable.","Dust assessment not carried out.","No dust-generating works in progress."],
    "5.02":["Not applicable.","Lighting not assessed during this inspection."],
    "5.03":["Not applicable.","Storage areas not assessed during this inspection."],
    "6.01":["Not applicable - no installation works during this shift.","Inspection/survey only - no equipment being installed."],
    "6.02":["Not applicable - no checklists required for current activities.","Survey/inspection only."],
    "7.01":["None currently.","No recommendations at this time.","No additional recommendations required."]
};

const SECTIONS = [
    {id:"0",title:"Previous Actions",items:[{id:"0.01",label:"Are previous actions reported appropriately addressed?"}]},
    {id:"1",title:"Site Documentation",items:[{id:"1.01",label:"Company identification & competence certification in order?"},{id:"1.02",label:"Is method statement available & suitable?"},{id:"1.03",label:"Do risk assessments cover activities, and are controls implemented suitable and sufficient?"},{id:"1.04",label:"Are records of method statement briefing available?"},{id:"1.05",label:"Permits (hot work, confined space, HV working)?"}]},
    {id:"2",title:"Construction Safety",items:[{id:"2.01",label:"Is scaffold, access equipment, ladders podiums being used?"},{id:"2.02",label:"Are people protected from falling materials?"},{id:"2.03",label:"Are lifting operations being undertaken and is suitable equipment being used?"},{id:"2.04",label:"Have services been identified and protected?"},{id:"2.05",label:"Is manual and/or mechanised handling taking place?"},{id:"2.06",label:"COSHH information and materials (including containers secure, hoses/triggers locked and stored within a bund)?"},{id:"2.07",label:"Is electrical plant in good condition (Earthing/RCD)?"},{id:"2.08",label:"Have portable electrical appliances been tested?"},{id:"2.09",label:"Are small tools suitable and in good condition?"},{id:"2.10",label:"Is there use of equipment associated with vibration risk?"},{id:"2.11",label:"Is the infrastructure protected? Is security at access gates and boundary fencing adequate?"},{id:"2.12",label:"Are safety signs and notices displayed?"},{id:"2.13",label:"Are Life Safety System Isolations in place (if applicable)?"}]},
    {id:"3",title:"General Site Issues",items:[{id:"3.01",label:"Are toilets & welfare suitable and sufficient?"},{id:"3.02",label:"Are emergency arrangements defined and briefed?"},{id:"3.03",label:"Is first aid suitable & sufficient?"},{id:"3.04",label:"Is suitable & sufficient PPE being worn:"}],subItems:[{id:"3.04a",label:"Hard Hat?"},{id:"3.04b",label:"HV Vest/Jacket?"},{id:"3.04c",label:"Safety Glasses?"},{id:"3.04d",label:"Correct Gloves for task?"},{id:"3.04e",label:"Safety footwear? (mandatory in all areas)"},{id:"3.04f",label:"Is any task specific PPE being used?"}]},
    {id:"4",title:"Evacuation",items:[{id:"4.01",label:"Are staff aware of evacuation procedure and assembly point in case of emergency?"},{id:"4.02",label:"Are staff aware of how to raise the alarm? Emergency contact details?"},{id:"4.03",label:"Are fire points available in the vicinity of the worksite?"},{id:"4.04",label:"Are escape routes free from obstructions?"},{id:"4.05",label:"Are there clear signs posted on escape routes leading to the final exit?"}]},
    {id:"5",title:"Environment",items:[{id:"5.01",label:"Is the site free of dust?"},{id:"5.02",label:"Is lighting adequate? Is it turned off when not required?"},{id:"5.03",label:"Is the site tidy and are storage areas maintained?"}]},
    {id:"6",title:"Quality",items:[{id:"6.01",label:"Is equipment being installed to the agreed and accepted standards?"},{id:"6.02",label:"Are checklist documents available and correctly filled out?"}]},
    {id:"7",title:"Representative Recommendation",items:[{id:"7.01",label:"Does the representative have any recommendations that would make the planned activities safer?"}]}
];

const defaultHeader={project:"",activity:"",location:"",client:"",representative:"",inspectionBy:"",contractor:"",inspectionNo:"",date:new Date().toISOString().split("T")[0],time:""};
const defaultAction=()=>({id:Date.now(),itemNo:"",description:"",category:"",proposedAction:"",actionOwner:"",closureDate:""});
const defaultSignoff={issuedByName:"",issuedByDate:"",issuedBySig:"",acceptedByName:"",acceptedByDate:"",acceptedBySig:"",additionalNotes:""};

function initItems(){const r={};SECTIONS.forEach(s=>{s.items.forEach(i=>{r[i.id]={status:"",comment:""};});if(s.subItems)s.subItems.forEach(i=>{r[i.id]={status:"",comment:""};});});return r;}

// ─── Header Select ───
function HeaderSelect({value,onChange,options,placeholder,t,multiline}){
    const [mode,setMode]=useState("select");
    const showCustom=mode==="custom"||(value&&!options.includes(value));
    const wrapStyle={display:"flex",width:"100%",minWidth:0,overflow:"hidden"};
    const fieldBase={flex:"1 1 0%",minWidth:0,padding:"8px 12px",borderRadius:"8px 0 0 8px",border:`1.5px solid ${t.border}`,borderRight:"none",fontSize:13,outline:"none",boxSizing:"border-box",backgroundColor:t.bgInput,color:t.text,fontFamily:"inherit"};
    const btnStyle={padding:"8px 12px",borderRadius:"0 8px 8px 0",border:`1.5px solid ${t.border}`,borderLeft:"none",backgroundColor:t.bgCardAlt,cursor:"pointer",fontSize:11,color:t.textMuted,fontFamily:"inherit",flexShrink:0,alignSelf:multiline?"flex-start":"auto"};
    if(showCustom) return (
        <div style={wrapStyle}>
            {multiline?<textarea value={value} onChange={e=>onChange(e.target.value)} placeholder={placeholder} rows={2} style={{...fieldBase,overflow:"hidden",resize:"vertical",minHeight:38}} />
                :<input type="text" value={value} onChange={e=>onChange(e.target.value)} placeholder={placeholder} style={{...fieldBase,overflow:"hidden",textOverflow:"ellipsis"}} />}
            <button onClick={()=>{setMode("select");onChange("");}} style={btnStyle}>▼</button>
        </div>
    );
    return (
        <div style={wrapStyle}>
            <select value={value} onChange={e=>onChange(e.target.value)}
                    style={{...fieldBase,appearance:"auto",overflow:"hidden",textOverflow:"ellipsis"}}>
                <option value="">— Select —</option>
                {options.map((o,i)=><option key={i} value={o}>{o}</option>)}
            </select>
            <button onClick={()=>setMode("custom")} style={btnStyle}>✎</button>
        </div>
    );
}

// ─── Status Toggle ───
function StatusToggle({value,onChange,t}){
    return (
        <div style={{display:"flex",gap:3,flexShrink:0}}>
            {["Y","N","N/A"].map(opt=>(
                <button key={opt} onClick={()=>onChange(value===opt?"":opt)}
                        style={{padding:"4px 9px",borderRadius:6,fontSize:11,cursor:"pointer",transition:"all 0.15s",fontFamily:"inherit",
                            border:value===opt?"2px solid transparent":`1px solid ${t.border}`,fontWeight:value===opt?700:400,
                            backgroundColor:value===opt?(opt==="Y"?t.statusY:opt==="N"?t.statusN:t.statusNA):t.bgInput,
                            color:value===opt?"#fff":t.text}}>{opt}</button>
            ))}
        </div>
    );
}

// ─── Comment Field ───
function CommentField({itemId,status,comment,onChangeComment,t}){
    const [showPresets,setShowPresets]=useState(false);
    const presets=(status==="Y"&&YES_COMMENTS[itemId])||(status==="N/A"&&NA_COMMENTS[itemId])||[];
    if(!status) return null;

    if(status==="N") return (
        <textarea value={comment} onChange={e=>onChangeComment(e.target.value)} placeholder="Describe the issue..."
                  rows={2} style={{width:"100%",padding:"8px 12px",borderRadius:8,border:`1.5px solid ${t.nBorder}`,backgroundColor:t.nBg,color:t.nText,fontSize:13,outline:"none",boxSizing:"border-box",resize:"vertical",minHeight:40,fontFamily:"inherit"}} />
    );

    // Check which presets are currently in the comment
    const isSelected=(preset)=>comment.split(" ").join(" ").includes(preset);
    const selectedCount=presets.filter(p=>isSelected(p)).length;

    const togglePreset=(preset)=>{
        if(isSelected(preset)){
            // Remove this preset from comment
            let updated=comment.replace(preset,"").replace(/\s{2,}/g," ").trim();
            onChangeComment(updated);
        } else {
            // Append preset to comment
            const sep=comment.trim()?" ":"";
            onChangeComment(comment.trim()+sep+preset);
        }
    };

    const borderColor=status==="Y"?t.yBorder:t.border;
    const bgColor=comment?(status==="Y"?t.yBg:t.naBg):t.bgInput;

    return (
        <div>
            {comment&&(
                <div style={{marginBottom:6,padding:"8px 12px",backgroundColor:status==="Y"?t.badgeBg:t.naBg,border:`1px solid ${status==="Y"?t.badgeBorder:t.border}`,borderRadius:8,fontSize:12,color:status==="Y"?t.badgeText:t.naText,display:"flex",alignItems:"flex-start",gap:8}}>
                    <span style={{flex:1,fontStyle:status==="N/A"?"italic":"normal"}}>{comment}</span>
                    <button onClick={()=>onChangeComment("")} style={{background:"none",border:"none",cursor:"pointer",color:t.textMuted,fontSize:14,flexShrink:0,padding:0,lineHeight:1}}>✕</button>
                </div>
            )}
            <div style={{display:"flex",gap:6,alignItems:"stretch"}}>
        <textarea value={comment} onChange={e=>onChangeComment(e.target.value)}
                  placeholder={presets.length>0?"Select presets below or type here...":"Type comment..."}
                  rows={2} style={{flex:1,padding:"8px 12px",borderRadius:8,border:`1.5px solid ${borderColor}`,backgroundColor:bgColor,color:t.text,fontSize:13,outline:"none",boxSizing:"border-box",resize:"vertical",minHeight:40,fontFamily:"inherit"}} />
                {presets.length>0&&(
                    <button onClick={()=>setShowPresets(!showPresets)}
                            style={{padding:"8px 10px",borderRadius:8,border:`1px solid ${t.border}`,backgroundColor:showPresets?t.bgHover:t.bgInput,cursor:"pointer",fontSize:16,color:t.textMuted,flexShrink:0,fontFamily:"inherit",lineHeight:1,alignSelf:"flex-start",position:"relative"}}>
                        {showPresets?"▲":"▼"}
                        {selectedCount>0&&!showPresets&&<span style={{position:"absolute",top:-6,right:-6,width:16,height:16,borderRadius:8,backgroundColor:status==="Y"?t.accentGreen:t.statusNA,color:"#fff",fontSize:9,fontWeight:700,display:"flex",alignItems:"center",justifyContent:"center"}}>{selectedCount}</span>}
                    </button>
                )}
            </div>
            {showPresets&&presets.length>0&&(
                <div style={{marginTop:6,border:`1px solid ${t.border}`,borderRadius:8,backgroundColor:t.presetBg,overflow:"hidden",boxShadow:"0 4px 12px rgba(0,0,0,0.15)"}}>
                    <div style={{padding:"6px 14px",borderBottom:`1px solid ${t.borderLight}`,fontSize:10,color:t.textMuted,fontWeight:600,textTransform:"uppercase",letterSpacing:"0.5px",display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                        <span>Select one or more ({selectedCount} selected)</span>
                        {selectedCount>0&&<button onClick={()=>onChangeComment("")} style={{background:"none",border:"none",cursor:"pointer",fontSize:10,color:t.accentRed,fontWeight:600,fontFamily:"inherit"}}>Clear all</button>}
                    </div>
                    {presets.map((p,i)=>{
                        const active=isSelected(p);
                        return (
                            <button key={i} onClick={()=>togglePreset(p)}
                                    style={{width:"100%",padding:"10px 14px",border:"none",borderBottom:i<presets.length-1?`1px solid ${t.borderLight}`:"none",
                                        backgroundColor:active?t.presetActiveBg:t.presetBg,cursor:"pointer",fontSize:12,color:t.text,textAlign:"left",fontFamily:"inherit",display:"flex",alignItems:"flex-start",gap:8}}
                                    onMouseEnter={e=>{if(!active)e.target.style.backgroundColor=t.presetHover}}
                                    onMouseLeave={e=>{e.target.style.backgroundColor=active?t.presetActiveBg:t.presetBg}}>
                                <span style={{width:16,height:16,borderRadius:4,border:`1.5px solid ${active?(status==="Y"?t.accentGreen:t.statusNA):t.border}`,backgroundColor:active?(status==="Y"?t.accentGreen:t.statusNA):"transparent",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0,fontSize:10,color:"#fff",marginTop:1}}>{active?"✓":""}</span>
                                <span>{p}</span>
                            </button>
                        );
                    })}
                </div>
            )}
        </div>
    );
}

// ─── Signature Pad ───
function SignaturePad({value,onChange,t}){
    const canvasRef=useRef(null);
    const [drawing,setDrawing]=useState(false);
    const [mode,setMode]=useState(value?"preview":"idle"); // idle | draw | preview
    const lastPos=useRef(null);

    const getPos=(e)=>{
        const canvas=canvasRef.current;
        const rect=canvas.getBoundingClientRect();
        const clientX=e.touches?e.touches[0].clientX:e.clientX;
        const clientY=e.touches?e.touches[0].clientY:e.clientY;
        return {x:(clientX-rect.left)*(canvas.width/rect.width),y:(clientY-rect.top)*(canvas.height/rect.height)};
    };

    const startDraw=(e)=>{
        e.preventDefault();
        setDrawing(true);
        lastPos.current=getPos(e);
    };

    const doDraw=(e)=>{
        if(!drawing)return;
        e.preventDefault();
        const canvas=canvasRef.current;
        const ctx=canvas.getContext("2d");
        const pos=getPos(e);
        ctx.beginPath();
        ctx.moveTo(lastPos.current.x,lastPos.current.y);
        ctx.lineTo(pos.x,pos.y);
        ctx.strokeStyle="#1a1a1a";
        ctx.lineWidth=2;
        ctx.lineCap="round";
        ctx.lineJoin="round";
        ctx.stroke();
        lastPos.current=pos;
    };

    const endDraw=()=>{
        if(!drawing)return;
        setDrawing(false);
        lastPos.current=null;
    };

    const clearCanvas=()=>{
        const canvas=canvasRef.current;
        if(canvas){const ctx=canvas.getContext("2d");ctx.clearRect(0,0,canvas.width,canvas.height);}
    };

    const saveCanvas=()=>{
        const canvas=canvasRef.current;
        if(canvas){onChange(canvas.toDataURL("image/png"));setMode("preview");}
    };

    const handleUpload=imageInputHandler(dataUrl=>{onChange(dataUrl);setMode("preview");},{compress:false});

    const handleClear=()=>{onChange("");setMode("idle");};

    // Preview mode (signature exists)
    if(mode==="preview"&&value) return (
        <div style={{border:`1.5px solid ${t.border}`,borderRadius:8,padding:4,backgroundColor:t.bgInput,position:"relative",display:"inline-block"}}>
            <img src={value} alt="Signature" style={{height:60,maxWidth:200,objectFit:"contain",display:"block"}} />
            <button onClick={handleClear}
                    style={{position:"absolute",top:4,right:4,width:20,height:20,borderRadius:4,border:"none",backgroundColor:"rgba(220,38,38,0.85)",color:"#fff",cursor:"pointer",fontSize:10,lineHeight:1}}>✕</button>
        </div>
    );

    // Draw mode
    if(mode==="draw") return (
        <div>
            <div style={{border:`2px solid ${t.accent}`,borderRadius:8,overflow:"hidden",backgroundColor:"#fff",position:"relative",touchAction:"none"}}>
                <canvas ref={canvasRef} width={400} height={120}
                        style={{width:"100%",height:120,display:"block",cursor:"crosshair"}}
                        onMouseDown={startDraw} onMouseMove={doDraw} onMouseUp={endDraw} onMouseLeave={endDraw}
                        onTouchStart={startDraw} onTouchMove={doDraw} onTouchEnd={endDraw} />
                <div style={{position:"absolute",bottom:8,left:0,right:0,borderBottom:`1px dashed #ccc`,marginLeft:16,marginRight:16}} />
            </div>
            <div style={{display:"flex",gap:6,marginTop:6}}>
                <button onClick={saveCanvas} style={{padding:"6px 14px",borderRadius:6,border:"none",backgroundColor:t.accentGreen,color:"#fff",cursor:"pointer",fontSize:11,fontWeight:600,fontFamily:"inherit"}}>Done</button>
                <button onClick={clearCanvas} style={{padding:"6px 14px",borderRadius:6,border:`1px solid ${t.border}`,backgroundColor:t.bgInput,color:t.text,cursor:"pointer",fontSize:11,fontWeight:600,fontFamily:"inherit"}}>Clear</button>
                <button onClick={()=>setMode("idle")} style={{padding:"6px 14px",borderRadius:6,border:`1px solid ${t.border}`,backgroundColor:t.bgInput,color:t.textMuted,cursor:"pointer",fontSize:11,fontFamily:"inherit"}}>Cancel</button>
            </div>
        </div>
    );

    // Idle mode (no signature)
    return (
        <div style={{display:"flex",gap:6,flexWrap:"wrap"}}>
            <button onClick={()=>setMode("draw")}
                    style={{padding:"8px 16px",borderRadius:8,border:`1.5px dashed ${t.border}`,backgroundColor:t.bgInput,color:t.textMuted,cursor:"pointer",fontSize:12,fontFamily:"inherit",display:"flex",alignItems:"center",gap:6}}>
                <span style={{fontSize:16}}>✍</span> Draw Signature
            </button>
            <label style={{padding:"8px 16px",borderRadius:8,border:`1.5px dashed ${t.border}`,backgroundColor:t.bgInput,color:t.textMuted,cursor:"pointer",fontSize:12,fontFamily:"inherit",display:"flex",alignItems:"center",gap:6}}>
                <span style={{fontSize:14}}>📷</span> Upload Image
                <input type="file" accept={IMAGE_ACCEPT} onChange={handleUpload} style={{display:"none"}} />
            </label>
        </div>
    );
}

// ─── Print Document (always light for printing) ───
function PrintDocument({header,items,actions,signoff,distributions,images,logoSrc}){
    const c={border:"1px solid #333",padding:"4px 6px",fontSize:"9px",verticalAlign:"top"};
    const h={...c,backgroundColor:"#1a3a5c",color:"#fff",fontWeight:700};
    const imagePages=[];for(let i=0;i<images.length;i+=4)imagePages.push(images.slice(i,i+4));
    return (
        <div style={{fontFamily:"'Segoe UI',Arial,sans-serif",color:"#1a1a1a",backgroundColor:"#fff",maxWidth:"210mm",margin:"0 auto",padding:"10mm",fontSize:"9px",lineHeight:1.4}}>
            <div style={{borderBottom:"3px solid #1a3a5c",paddingBottom:8,marginBottom:12,display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                <div>
                    <div style={{fontSize:"14px",fontWeight:800,color:"#1a3a5c"}}>FORM: FO-057 Planned General Inspection</div>
                    <div style={{fontSize:"11px",fontWeight:600,color:"#555"}}>Heathrow Minor Works/Project Teams</div>
                </div>
                <img src={logoSrc} alt="Logo" style={{height:36,objectFit:"contain"}} />
            </div>
            <table style={{width:"100%",borderCollapse:"collapse",marginBottom:12}}><tbody>
            {[["Project:",header.project,"Activity:",header.activity],["Location:",header.location,"Client:",header.client],["Representative (Auditee):",header.representative,"Inspection By:",header.inspectionBy],["Contractor:",header.contractor,"Inspection No:",header.inspectionNo],["Date:",header.date,"Time:",header.time]].map((r,i)=>(
                <tr key={i}><td style={{...h,width:"14%"}}>{r[0]}</td><td style={{...c,width:"36%"}}>{r[1]}</td><td style={{...h,width:"14%"}}>{r[2]}</td><td style={{...c,width:"36%"}}>{r[3]}</td></tr>
            ))}
            </tbody></table>
            <table style={{width:"100%",borderCollapse:"collapse",marginBottom:12}}>
                <thead><tr><th style={{...h,width:"7%"}}>Item No.</th><th style={{...h,width:"38%"}}>Requirement</th><th style={{...h,width:"10%",textAlign:"center"}}>Safe (Y) / Unsafe (N) / N/A</th><th style={{...h,width:"45%"}}>Comments</th></tr></thead>
                <tbody>
                {SECTIONS.map(section=>(
                    <>
                        <tr key={`s${section.id}`}><td colSpan={4} style={{...c,backgroundColor:"#e8eef4",fontWeight:700,fontSize:"10px",color:"#1a3a5c"}}>{section.id}.0 {section.title}</td></tr>
                        {section.items.map(item=>{const it=items[item.id];const naDefault=NA_COMMENTS[item.id]?NA_COMMENTS[item.id][0]:"Not applicable.";const cmt=it?.status==="N/A"?(it?.comment||naDefault):(it?.comment||"");
                            return <tr key={item.id}><td style={{...c,textAlign:"center",fontWeight:600}}>{item.id}</td><td style={c}>{item.label}</td><td style={{...c,textAlign:"center",fontWeight:700,color:it?.status==="N"?"#c0392b":it?.status==="Y"?"#27ae60":"#7f8c8d"}}>{it?.status||"—"}</td><td style={c}>{cmt}</td></tr>;})}
                        {section.subItems?.map(item=>{const it=items[item.id];const naDefault=NA_COMMENTS[item.id]?NA_COMMENTS[item.id][0]:"Not applicable.";const cmt=it?.status==="N/A"?(it?.comment||naDefault):(it?.comment||"");
                            return <tr key={item.id}><td style={{...c,textAlign:"center"}}></td><td style={{...c,paddingLeft:20,fontStyle:"italic"}}>{item.label}</td><td style={{...c,textAlign:"center",fontWeight:700,color:it?.status==="N"?"#c0392b":it?.status==="Y"?"#27ae60":"#7f8c8d"}}>{it?.status||"—"}</td><td style={c}>{cmt}</td></tr>;})}
                    </>
                ))}
                <tr><td colSpan={4} style={{...c,backgroundColor:"#e8eef4",fontWeight:700,fontSize:"10px",color:"#1a3a5c"}}>8.0 Additional Site-Specific Questions</td></tr>
                <tr><td colSpan={4} style={{...c,minHeight:40,height:40}}>{signoff.additionalNotes}</td></tr>
                </tbody>
            </table>
            <div style={{fontSize:"8px",color:"#555",marginBottom:6}}><strong>Action Categories:</strong> <span style={{color:"#c0392b"}}>H = High</span> (Immediate risk – Stop work) | <span style={{color:"#e67e22"}}>M = Medium</span> (Rectify 24hrs–7 days) | <span style={{color:"#2980b9"}}>L = Low</span> (Minor / process improvement)</div>
            <table style={{width:"100%",borderCollapse:"collapse",marginBottom:12}}>
                <thead><tr><th style={{...h,width:"7%"}}>Item No.</th><th style={{...h,width:"25%"}}>Good Practice / Areas for Improvement</th><th style={{...h,width:"8%",textAlign:"center"}}>H/M/L</th><th style={{...h,width:"25%"}}>Proposed Action</th><th style={{...h,width:"15%"}}>Action Owner</th><th style={{...h,width:"12%"}}>Closure Date</th></tr></thead>
                <tbody>{actions.length===0?<tr><td colSpan={6} style={{...c,textAlign:"center",color:"#888",fontStyle:"italic"}}>No actions recorded</td></tr>:actions.map((a,i)=>(<tr key={i}><td style={{...c,textAlign:"center"}}>{a.itemNo}</td><td style={c}>{a.description}</td><td style={{...c,textAlign:"center",fontWeight:700,color:a.category==="H"?"#c0392b":a.category==="M"?"#e67e22":"#2980b9"}}>{a.category}</td><td style={c}>{a.proposedAction}</td><td style={c}>{a.actionOwner}</td><td style={c}>{a.closureDate}</td></tr>))}</tbody>
            </table>
            <table style={{width:"100%",borderCollapse:"collapse",marginBottom:12}}><tbody>
            <tr><td style={{...h,width:"20%"}}></td><td style={{...h,width:"28%"}}>Name</td><td style={{...h,width:"28%"}}>Signature</td><td style={{...h,width:"24%"}}>Date</td></tr>
            <tr>
                <td style={{...c,fontWeight:700}}>Report Issued by:</td>
                <td style={c}>{signoff.issuedByName}</td>
                <td style={{...c,padding:2}}>{signoff.issuedBySig&&<img src={signoff.issuedBySig} alt="" style={{height:36,maxWidth:"90%",objectFit:"contain"}} />}</td>
                <td style={c}>{signoff.issuedByDate}</td>
            </tr>
            <tr>
                <td style={{...c,fontWeight:700}}>Report Accepted by:</td>
                <td style={c}>{signoff.acceptedByName}</td>
                <td style={{...c,padding:2}}>{signoff.acceptedBySig&&<img src={signoff.acceptedBySig} alt="" style={{height:36,maxWidth:"90%",objectFit:"contain"}} />}</td>
                <td style={c}>{signoff.acceptedByDate}</td>
            </tr>
            </tbody></table>
            <div style={{fontSize:"8px",color:"#555",borderTop:"1px solid #ccc",paddingTop:6}}><strong>Distribution:</strong> {distributions||"Person accepting inspection on site • Project Manager/PIM • Minor Works Project HSE Manager • Senior HSE Manager for Transportation"}</div>
            {imagePages.map((page,pi)=>(
                <div key={pi} style={{pageBreakBefore:"always",paddingTop:12}}>
                    <div style={{borderBottom:"3px solid #1a3a5c",paddingBottom:8,marginBottom:12,display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                        <div>
                            <div style={{fontSize:"14px",fontWeight:800,color:"#1a3a5c"}}>FORM: FO-057 Planned General Inspection</div>
                            <div style={{fontSize:"11px",fontWeight:600,color:"#555"}}>Heathrow Minor Works/Project Teams — Photo Evidence (Page {pi+1})</div>
                        </div>
                        <img src={logoSrc} alt="Logo" style={{height:36,objectFit:"contain"}} />
                    </div>
                    <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gridTemplateRows:"1fr 1fr",gap:8,height:"calc(297mm - 60mm)"}}>
                        {page.map((img,i)=>(
                            <div key={i} style={{border:"1px solid #ddd",borderRadius:4,overflow:"hidden",display:"flex",flexDirection:"column"}}>
                                <div style={{flex:1,display:"flex",alignItems:"center",justifyContent:"center",backgroundColor:"#f8f8f8",overflow:"hidden"}}>
                                    <img src={img.dataUrl} alt="" style={{maxWidth:"100%",maxHeight:"100%",objectFit:"contain"}} />
                                </div>
                                {img.caption&&<div style={{padding:"4px 6px",fontSize:"8px",color:"#333",backgroundColor:"#f1f5f9",borderTop:"1px solid #ddd",textAlign:"center"}}>{img.caption}</div>}
                            </div>
                        ))}
                    </div>
                </div>
            ))}
        </div>
    );
}

// ─── Main App ───
export default function PGIForm({ onBack, logoSrc }) {
    const t=useTheme();
    const mobile=useMobile();
    const [view,setView]=useState("form");
    const [header,setHeader]=useState(defaultHeader);
    const [items,setItems]=useState(initItems);
    const [actions,setActions]=useState([]);
    const [signoff,setSignoff]=useState(defaultSignoff);
    const [activeSection,setActiveSection]=useState(null);
    const [distributions,setDistributions]=useState("");
    const [images,setImages]=useState([]);
    const printRef=useRef();

    const updateHeader=(k,v)=>setHeader(p=>({...p,[k]:v}));
    const updateSignoff=(k,v)=>setSignoff(p=>({...p,[k]:v}));
    const setItemStatus=useCallback((id,status)=>{setItems(p=>{const cur=p[id]||{status:"",comment:""};let comment=cur.comment;if(status!==cur.status)comment="";return{...p,[id]:{status,comment}};});},[]);
    const setItemComment=useCallback((id,comment)=>{setItems(p=>({...p,[id]:{...p[id],comment}}));},[]);
    const addAction=()=>setActions(p=>[...p,defaultAction()]);
    const removeAction=id=>setActions(p=>p.filter(a=>a.id!==id));
    const updateAction=(id,k,v)=>setActions(p=>p.map(a=>a.id===id?{...a,[k]:v}:a));

    const [converting,setConverting]=useState(0);
    const handleImageUpload=e=>{
        const files=Array.from(e.target.files);e.target.value="";
        processImageFiles(files,(dataUrl,file)=>setImages(prev=>[...prev,{id:Date.now()+Math.random(),dataUrl,caption:"",fileName:file.name}]),{onProgress:d=>setConverting(c=>c+d)});
    };
    const removeImage=id=>setImages(p=>p.filter(img=>img.id!==id));
    const updateImageCaption=(id,caption)=>setImages(p=>p.map(img=>img.id===id?{...img,caption}:img));
    const moveImage=(idx,dir)=>setImages(p=>{const a=[...p];const n=idx+dir;if(n<0||n>=a.length)return a;[a[idx],a[n]]=[a[n],a[idx]];return a;});

    const handlePrint=()=>{const win=window.open("","_blank");win.document.write(`<!DOCTYPE html><html><head><title>PGI FO-057 - ${header.project||"Report"}</title><style>@media print{body{margin:0}@page{size:A4;margin:8mm}}body{font-family:'Segoe UI',Arial,sans-serif;margin:0;padding:0;background:#fff;color:#1a1a1a;-webkit-print-color-adjust:exact;print-color-adjust:exact}</style></head><body>${printRef.current.innerHTML}</body></html>`);win.document.close();setTimeout(()=>win.print(),400);};
    const handleSaveJSON=()=>{const data={header,items,actions,signoff,distributions,images,exportedAt:new Date().toISOString()};const blob=new Blob([JSON.stringify(data,null,2)],{type:"application/json"});const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download=`PGI_${header.inspectionNo||"draft"}_${header.date||"nodate"}.json`;a.click();URL.revokeObjectURL(url);};
    const handleLoadJSON=()=>{const input=document.createElement("input");input.type="file";input.accept=".json";input.onchange=e=>{const file=e.target.files[0];if(!file)return;const reader=new FileReader();reader.onload=ev=>{try{const d=JSON.parse(ev.target.result);if(d.header)setHeader(d.header);if(d.items)setItems(d.items);if(d.actions)setActions(d.actions);if(d.signoff)setSignoff(d.signoff);if(d.distributions)setDistributions(d.distributions);if(d.images)setImages(d.images);}catch{alert("Invalid JSON file");}};reader.readAsText(file);};input.click();};

    const completionCount=Object.values(items).filter(i=>i.status).length;
    const totalItems=Object.keys(items).length;
    const pct=Math.round((completionCount/totalItems)*100);

    const inp={width:"100%",padding:"8px 12px",borderRadius:8,border:`1.5px solid ${t.border}`,fontSize:13,outline:"none",boxSizing:"border-box",backgroundColor:t.bgInput,color:t.text,fontFamily:"inherit"};

    if(view==="preview") return (
        <div style={{minHeight:"100vh",backgroundColor:t.bg}}>
            <div style={{position:"sticky",top:0,zIndex:10,backgroundColor:"#1e293b",padding:"10px 20px",display:"flex",alignItems:"center",gap:12,boxShadow:"0 2px 8px rgba(0,0,0,0.2)"}}>
                <button onClick={()=>setView("form")} style={{padding:"8px 16px",borderRadius:8,border:"1px solid #475569",backgroundColor:"transparent",color:"#e2e8f0",cursor:"pointer",fontSize:13,fontWeight:600,fontFamily:"inherit"}}>← Back</button>
                <button onClick={handlePrint} style={{padding:"8px 20px",borderRadius:8,border:"none",background:"linear-gradient(135deg,#059669,#10b981)",color:"#fff",cursor:"pointer",fontSize:13,fontWeight:700,fontFamily:"inherit"}}>Print / Save PDF</button>
                <span style={{color:"#94a3b8",fontSize:12}}>Preview{images.length>0?` — ${Math.ceil(images.length/4)} photo page(s)`:""}</span>
            </div>
            <div ref={printRef} style={{margin:"20px auto",maxWidth:900,backgroundColor:"#fff",boxShadow:"0 4px 24px rgba(0,0,0,0.12)",borderRadius:4,overflow:"hidden"}}>
                <PrintDocument header={header} items={items} actions={actions} signoff={signoff} distributions={distributions} images={images} logoSrc={logoSrc} />
            </div>
        </div>
    );

    return (
        <div style={{minHeight:"100vh",backgroundColor:t.bg,fontFamily:"'Inter','Segoe UI',-apple-system,sans-serif",color:t.text}}>
            <div style={{background:t.topBar,padding:"14px 20px",display:"flex",alignItems:"center",justifyContent:"space-between",position:"sticky",top:0,zIndex:10,boxShadow:"0 4px 16px rgba(0,0,0,0.15)",flexWrap:"wrap",gap:10}}>
                <div style={{display:"flex",alignItems:"center",gap:12}}>
                    {onBack&&<button onClick={onBack} style={{padding:"6px 12px",borderRadius:8,border:"1px solid #475569",backgroundColor:"transparent",color:"#cbd5e1",cursor:"pointer",fontSize:12,fontWeight:600,fontFamily:"inherit"}}>← Menu</button>}
                    <div>
                        <div style={{fontSize:15,fontWeight:800,color:t.topBarText}}>FO-057 PGI Generator</div>
                        <div style={{fontSize:10,color:"#64748b",marginTop:2}}>Planned General Inspection — Heathrow Minor Works</div>
                    </div>
                </div>
                <div style={{display:"flex",alignItems:"center",gap:8,flexWrap:"wrap"}}>
                    <div style={{backgroundColor:t.progressBg,borderRadius:20,padding:"4px 12px",display:"flex",alignItems:"center",gap:6}}>
                        <div style={{width:60,height:5,backgroundColor:t.progressTrack,borderRadius:3,overflow:"hidden"}}>
                            <div style={{width:`${pct}%`,height:"100%",backgroundColor:pct===100?"#10b981":"#3b82f6",borderRadius:3,transition:"width 0.3s"}} />
                        </div>
                        <span style={{fontSize:10,color:"#94a3b8",fontWeight:600}}>{pct}%</span>
                    </div>
                    <button onClick={handleLoadJSON} style={{padding:"7px 14px",borderRadius:8,border:"1px solid #475569",backgroundColor:"transparent",color:"#cbd5e1",cursor:"pointer",fontSize:12,fontWeight:600,fontFamily:"inherit"}}>Load</button>
                    <button onClick={handleSaveJSON} style={{padding:"7px 14px",borderRadius:8,border:"1px solid #475569",backgroundColor:"transparent",color:"#cbd5e1",cursor:"pointer",fontSize:12,fontWeight:600,fontFamily:"inherit"}}>Save</button>
                    <button onClick={()=>setView("preview")} style={{padding:"7px 18px",borderRadius:8,border:"none",backgroundColor:"#2563eb",color:"#fff",cursor:"pointer",fontSize:12,fontWeight:700,fontFamily:"inherit"}}>Preview</button>
                </div>
            </div>

            <div style={{maxWidth:860,margin:"0 auto",padding:"20px 16px"}}>
                {/* Header */}
                <div style={{backgroundColor:t.bgCard,borderRadius:12,padding:20,marginBottom:14,border:`1px solid ${t.border}`,overflow:"hidden"}}>
                    <div style={{fontSize:14,fontWeight:700,marginBottom:14}}>Inspection Details</div>
                    <div style={{display:"grid",gridTemplateColumns:mobile?"1fr":"minmax(0,1fr) minmax(0,1fr)",gap:12}}>
                        {[["project","Project"],["activity","Activity"],["location","Location"],["client","Client"],["representative","Representative (Auditee)"],["inspectionBy","Inspection By"],["contractor","Contractor"]].map(([key,label])=>(
                            <div key={key} style={{minWidth:0,overflow:"hidden"}}>
                                <label style={{fontSize:11,fontWeight:600,color:t.textMuted,marginBottom:4,display:"block",textTransform:"uppercase",letterSpacing:"0.5px"}}>{label}</label>
                                <HeaderSelect value={header[key]} onChange={v=>updateHeader(key,v)} options={HEADER_OPTIONS[key]} placeholder={label} t={t} multiline={key==="activity"} />
                            </div>
                        ))}
                        <div><label style={{fontSize:11,fontWeight:600,color:t.textMuted,marginBottom:4,display:"block",textTransform:"uppercase",letterSpacing:"0.5px"}}>Inspection No.</label><input type="text" value={header.inspectionNo} onChange={e=>updateHeader("inspectionNo",e.target.value)} style={inp} placeholder="e.g. 040" /></div>
                        <div><label style={{fontSize:11,fontWeight:600,color:t.textMuted,marginBottom:4,display:"block",textTransform:"uppercase",letterSpacing:"0.5px"}}>Date</label><input type="date" value={header.date} onChange={e=>updateHeader("date",e.target.value)} style={inp} /></div>
                        <div><label style={{fontSize:11,fontWeight:600,color:t.textMuted,marginBottom:4,display:"block",textTransform:"uppercase",letterSpacing:"0.5px"}}>Time</label><input type="time" value={header.time} onChange={e=>updateHeader("time",e.target.value)} style={inp} /></div>
                    </div>
                </div>

                {/* Sections */}
                {SECTIONS.map(section=>{
                    const isOpen=activeSection===section.id;
                    const all=[...section.items,...(section.subItems||[])];
                    const filled=all.filter(i=>items[i.id]?.status).length;
                    const allDone=filled===all.length;
                    return (
                        <div key={section.id} style={{backgroundColor:t.bgCard,borderRadius:12,marginBottom:8,border:`1px solid ${t.border}`,overflow:"hidden"}}>
                            <button onClick={()=>setActiveSection(isOpen?null:section.id)}
                                    style={{width:"100%",padding:"12px 18px",display:"flex",alignItems:"center",justifyContent:"space-between",border:"none",backgroundColor:isOpen?t.sectionOpen:t.bgCard,cursor:"pointer",fontFamily:"inherit",color:t.text}}>
                                <div style={{display:"flex",alignItems:"center",gap:10}}>
                                    <span style={{width:26,height:26,borderRadius:7,backgroundColor:allDone?"#064e3b":t.bgCardAlt,display:"flex",alignItems:"center",justifyContent:"center",fontSize:13,color:allDone?"#10b981":t.textMuted,fontWeight:600}}>{allDone?"✓":section.id}</span>
                                    <span style={{fontSize:13,fontWeight:600}}>{section.title}</span>
                                </div>
                                <div style={{display:"flex",alignItems:"center",gap:8}}>
                                    <span style={{fontSize:11,color:t.textDim}}>{filled}/{all.length}</span>
                                    <span style={{fontSize:11,color:t.textDim,transform:isOpen?"rotate(180deg)":"rotate(0)",transition:"transform 0.2s"}}>▼</span>
                                </div>
                            </button>
                            {isOpen&&(
                                <div style={{padding:"0 18px 14px"}}>
                                    {section.items.map(item=>(
                                        <div key={item.id} style={{padding:"10px 0",borderBottom:`1px solid ${t.borderLight}`}}>
                                            <div style={{display:"flex",alignItems:"flex-start",gap:10,marginBottom:6}}>
                                                <span style={{fontSize:11,fontWeight:700,color:t.textMuted,minWidth:34,flexShrink:0}}>{item.id}</span>
                                                <span style={{fontSize:13,flex:1,minWidth:0}}>{item.label}</span>
                                                <StatusToggle value={items[item.id]?.status} onChange={v=>setItemStatus(item.id,v)} t={t} />
                                            </div>
                                            <div style={{marginLeft:44}}>
                                                <CommentField itemId={item.id} status={items[item.id]?.status} comment={items[item.id]?.comment||""} onChangeComment={v=>setItemComment(item.id,v)} t={t} />
                                            </div>
                                        </div>
                                    ))}
                                    {section.subItems?.map(item=>(
                                        <div key={item.id} style={{padding:"8px 0 8px 44px",borderBottom:`1px solid ${t.borderLight}`}}>
                                            <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:4}}>
                                                <span style={{fontSize:13,flex:1,fontStyle:"italic",minWidth:0,color:t.textMuted}}>{item.label}</span>
                                                <StatusToggle value={items[item.id]?.status} onChange={v=>setItemStatus(item.id,v)} t={t} />
                                            </div>
                                            <CommentField itemId={item.id} status={items[item.id]?.status} comment={items[item.id]?.comment||""} onChangeComment={v=>setItemComment(item.id,v)} t={t} />
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    );
                })}

                {/* Actions */}
                <div style={{backgroundColor:t.bgCard,borderRadius:12,padding:20,marginBottom:14,marginTop:14,border:`1px solid ${t.border}`}}>
                    <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:14}}>
                        <div style={{fontSize:14,fontWeight:700}}>Actions / Good Practice</div>
                        <button onClick={addAction} style={{padding:"7px 16px",borderRadius:8,border:"none",backgroundColor:t.accent,color:"#fff",cursor:"pointer",fontSize:12,fontWeight:600,fontFamily:"inherit"}}>+ Add Action</button>
                    </div>
                    {actions.length===0&&<div style={{textAlign:"center",padding:20,color:t.textDim,fontSize:13}}>No actions added yet.</div>}
                    {actions.map((action,idx)=>(
                        <div key={action.id} style={{padding:14,borderRadius:10,border:`1px solid ${t.border}`,marginBottom:8,backgroundColor:t.bgCardAlt}}>
                            <div style={{display:"flex",justifyContent:"space-between",marginBottom:8}}>
                                <span style={{fontSize:12,fontWeight:700,color:t.textMuted}}>Action #{idx+1}</span>
                                <button onClick={()=>removeAction(action.id)} style={{fontSize:11,color:t.accentRed,background:"none",border:"none",cursor:"pointer",fontWeight:600}}>✕ Remove</button>
                            </div>
                            <div style={{display:"grid",gridTemplateColumns:mobile?"1fr":"70px 1fr 90px",gap:8,marginBottom:8}}>
                                <div><label style={{fontSize:10,fontWeight:600,color:t.textMuted,display:"block",marginBottom:3}}>Item No.</label><input value={action.itemNo} onChange={e=>updateAction(action.id,"itemNo",e.target.value)} style={inp} placeholder="2.01" /></div>
                                <div><label style={{fontSize:10,fontWeight:600,color:t.textMuted,display:"block",marginBottom:3}}>Description</label><input value={action.description} onChange={e=>updateAction(action.id,"description",e.target.value)} style={inp} /></div>
                                <div><label style={{fontSize:10,fontWeight:600,color:t.textMuted,display:"block",marginBottom:3}}>Cat.</label><select value={action.category} onChange={e=>updateAction(action.id,"category",e.target.value)} style={{...inp,appearance:"auto"}}><option value="">—</option><option value="H">H</option><option value="M">M</option><option value="L">L</option></select></div>
                            </div>
                            <div style={{display:"grid",gridTemplateColumns:mobile?"1fr":"1fr 1fr 130px",gap:8}}>
                                <div><label style={{fontSize:10,fontWeight:600,color:t.textMuted,display:"block",marginBottom:3}}>Proposed Action</label><input value={action.proposedAction} onChange={e=>updateAction(action.id,"proposedAction",e.target.value)} style={inp} /></div>
                                <div><label style={{fontSize:10,fontWeight:600,color:t.textMuted,display:"block",marginBottom:3}}>Action Owner</label><input value={action.actionOwner} onChange={e=>updateAction(action.id,"actionOwner",e.target.value)} style={inp} /></div>
                                <div><label style={{fontSize:10,fontWeight:600,color:t.textMuted,display:"block",marginBottom:3}}>Closure Date</label><input type="date" value={action.closureDate} onChange={e=>updateAction(action.id,"closureDate",e.target.value)} style={inp} /></div>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Photos */}
                <div style={{backgroundColor:t.bgCard,borderRadius:12,padding:20,marginBottom:14,border:`1px solid ${t.border}`}}>
                    <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:14}}>
                        <div style={{fontSize:14,fontWeight:700}}>Photo Evidence</div>
                        <label style={{padding:"7px 16px",borderRadius:8,border:"none",backgroundColor:t.accent,color:"#fff",cursor:"pointer",fontSize:12,fontWeight:600,display:"inline-flex",alignItems:"center",gap:4,fontFamily:"inherit"}}>
                            + Upload Photos<input type="file" accept={IMAGE_ACCEPT} multiple onChange={handleImageUpload} style={{display:"none"}} />
                        </label>
                    </div>
                    {converting>0&&<div style={{padding:"8px 12px",marginBottom:10,borderRadius:8,fontSize:12,backgroundColor:t.bgCardAlt,border:`1px solid ${t.border}`,color:t.textMuted}}>Processing {converting} photo{converting!==1?"s":""}… (HEIC photos can take a few seconds)</div>}
                    {images.length===0&&converting===0&&<div style={{textAlign:"center",padding:20,color:t.textDim,fontSize:13}}>No photos uploaded. Images appear 4 per page in the report.</div>}
                    {images.length>0&&<div style={{fontSize:11,color:t.textMuted,marginBottom:10}}>{images.length} photo(s) — {Math.ceil(images.length/4)} page(s) in report</div>}
                    <div style={{display:"grid",gridTemplateColumns:mobile?"repeat(2,1fr)":"repeat(4,1fr)",gap:8}}>
                        {images.map((img,idx)=>(
                            <div key={img.id} style={{border:`1px solid ${t.border}`,borderRadius:8,overflow:"hidden",backgroundColor:t.bgCardAlt}}>
                                <div style={{position:"relative",aspectRatio:"4/3",backgroundColor:t.bg,display:"flex",alignItems:"center",justifyContent:"center",overflow:"hidden"}}>
                                    <img src={img.dataUrl} alt="" style={{maxWidth:"100%",maxHeight:"100%",objectFit:"contain"}} />
                                    <div style={{position:"absolute",top:3,right:3,display:"flex",gap:2}}>
                                        {idx>0&&<button onClick={()=>moveImage(idx,-1)} style={{width:20,height:20,borderRadius:4,border:"none",backgroundColor:"rgba(0,0,0,0.6)",color:"#fff",cursor:"pointer",fontSize:9}}>←</button>}
                                        {idx<images.length-1&&<button onClick={()=>moveImage(idx,1)} style={{width:20,height:20,borderRadius:4,border:"none",backgroundColor:"rgba(0,0,0,0.6)",color:"#fff",cursor:"pointer",fontSize:9}}>→</button>}
                                        <button onClick={()=>removeImage(img.id)} style={{width:20,height:20,borderRadius:4,border:"none",backgroundColor:"rgba(220,38,38,0.85)",color:"#fff",cursor:"pointer",fontSize:9}}>✕</button>
                                    </div>
                                    {idx%4===0&&<div style={{position:"absolute",bottom:3,left:3,fontSize:8,backgroundColor:"rgba(0,0,0,0.6)",color:"#fff",padding:"1px 5px",borderRadius:3}}>Pg {Math.floor(idx/4)+1}</div>}
                                </div>
                                <input value={img.caption} onChange={e=>updateImageCaption(img.id,e.target.value)} placeholder="Caption..." style={{width:"100%",padding:"5px 8px",border:"none",borderTop:`1px solid ${t.border}`,fontSize:10,outline:"none",boxSizing:"border-box",fontFamily:"inherit",backgroundColor:t.bgCardAlt,color:t.text}} />
                            </div>
                        ))}
                    </div>
                </div>

                {/* Sign-off */}
                <div style={{backgroundColor:t.bgCard,borderRadius:12,padding:20,marginBottom:14,border:`1px solid ${t.border}`,overflow:"hidden"}}>
                    <div style={{fontSize:14,fontWeight:700,marginBottom:14}}>Sign-off & Distribution</div>

                    {/* Report Issued By */}
                    <div style={{padding:14,borderRadius:10,border:`1px solid ${t.border}`,backgroundColor:t.bgCardAlt,marginBottom:10}}>
                        <div style={{fontSize:12,fontWeight:700,color:t.textMuted,marginBottom:10,textTransform:"uppercase",letterSpacing:"0.5px"}}>Report Issued By</div>
                        <div style={{display:"grid",gridTemplateColumns:mobile?"1fr":"1fr 1fr",gap:12,marginBottom:12}}>
                            <div style={{minWidth:0,overflow:"hidden"}}>
                                <label style={{fontSize:11,fontWeight:600,color:t.textMuted,marginBottom:4,display:"block"}}>Name</label>
                                <HeaderSelect value={signoff.issuedByName} onChange={v=>updateSignoff("issuedByName",v)} options={HEADER_OPTIONS.inspectionBy} placeholder="Name" t={t} />
                            </div>
                            <div>
                                <label style={{fontSize:11,fontWeight:600,color:t.textMuted,marginBottom:4,display:"block"}}>Date</label>
                                <input type="date" value={signoff.issuedByDate} onChange={e=>updateSignoff("issuedByDate",e.target.value)} style={inp} />
                            </div>
                        </div>
                        <div>
                            <label style={{fontSize:11,fontWeight:600,color:t.textMuted,marginBottom:6,display:"block"}}>Signature</label>
                            <SignaturePad value={signoff.issuedBySig} onChange={v=>updateSignoff("issuedBySig",v)} t={t} />
                        </div>
                    </div>

                    {/* Report Accepted By */}
                    <div style={{padding:14,borderRadius:10,border:`1px solid ${t.border}`,backgroundColor:t.bgCardAlt,marginBottom:12}}>
                        <div style={{fontSize:12,fontWeight:700,color:t.textMuted,marginBottom:10,textTransform:"uppercase",letterSpacing:"0.5px"}}>Report Accepted By</div>
                        <div style={{display:"grid",gridTemplateColumns:mobile?"1fr":"1fr 1fr",gap:12,marginBottom:12}}>
                            <div style={{minWidth:0,overflow:"hidden"}}>
                                <label style={{fontSize:11,fontWeight:600,color:t.textMuted,marginBottom:4,display:"block"}}>Name</label>
                                <HeaderSelect value={signoff.acceptedByName} onChange={v=>updateSignoff("acceptedByName",v)} options={HEADER_OPTIONS.representative} placeholder="Name" t={t} />
                            </div>
                            <div>
                                <label style={{fontSize:11,fontWeight:600,color:t.textMuted,marginBottom:4,display:"block"}}>Date</label>
                                <input type="date" value={signoff.acceptedByDate} onChange={e=>updateSignoff("acceptedByDate",e.target.value)} style={inp} />
                            </div>
                        </div>
                        <div>
                            <label style={{fontSize:11,fontWeight:600,color:t.textMuted,marginBottom:6,display:"block"}}>Signature</label>
                            <SignaturePad value={signoff.acceptedBySig} onChange={v=>updateSignoff("acceptedBySig",v)} t={t} />
                        </div>
                    </div>

                    <div style={{marginTop:12}}><label style={{fontSize:11,fontWeight:600,color:t.textMuted,marginBottom:4,display:"block",textTransform:"uppercase",letterSpacing:"0.5px"}}>Additional Notes (Section 8.0)</label><textarea value={signoff.additionalNotes} onChange={e=>updateSignoff("additionalNotes",e.target.value)} rows={3} style={{...inp,resize:"vertical"}} placeholder="Additional site-specific notes..." /></div>
                    <div style={{marginTop:12}}><label style={{fontSize:11,fontWeight:600,color:t.textMuted,marginBottom:4,display:"block",textTransform:"uppercase",letterSpacing:"0.5px"}}>Distribution List</label><textarea value={distributions} onChange={e=>setDistributions(e.target.value)} rows={2} style={{...inp,resize:"vertical"}} placeholder="Names / emails for report distribution..." /></div>
                </div>

                <div style={{display:"flex",gap:10,justifyContent:"center",padding:"14px 0 36px"}}>
                    <button onClick={handleSaveJSON} style={{padding:"12px 24px",borderRadius:10,border:`2px solid ${t.border}`,backgroundColor:t.bgCard,color:t.text,cursor:"pointer",fontSize:14,fontWeight:700,fontFamily:"inherit"}}>Save Draft (JSON)</button>
                    <button onClick={()=>setView("preview")} style={{padding:"12px 24px",borderRadius:10,border:"none",backgroundColor:t.accent,color:"#fff",cursor:"pointer",fontSize:14,fontWeight:700,fontFamily:"inherit",boxShadow:"0 4px 16px rgba(0,0,0,0.2)"}}>Preview & Print</button>
                </div>
            </div>
        </div>
    );
}