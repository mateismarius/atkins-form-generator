// Colours for Yes/No answers that follow the meaning of the question:
// for "Any H&S issues?" a "Yes" is bad (red) and a "No" is good (green).

export const GOOD="#059669";
export const BAD="#dc2626";
export const NEUTRAL="#6b7280";

const NEGATIVE_WORDS=/\b(issues?|incidents?|accidents?|near miss(es)?|injur(y|ies)|damages?|defects?|delays?|concerns?|problems?|hazards?|spills?|breach(es)?)\b/i;

/** True when answering "Yes" to this question means something went wrong. */
export const isNegativeLabel=label=>NEGATIVE_WORDS.test(label||"");

/** Colour for an answer; pass invert=true for negatively phrased questions. */
export function answerColor(value,invert=false){
    if(value==="Yes") return invert?BAD:GOOD;
    if(value==="No") return invert?GOOD:BAD;
    return NEUTRAL;
}
