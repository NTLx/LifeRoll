export interface TravelLimits {budget?:number;currency?:string;walkingMinutes?:number;accessible?:boolean}
export interface TravelFacts {cost?:number;currency?:string;walkingMinutes?:number;accessible?:boolean}
export function checkTravelLimits(facts:readonly TravelFacts[],limits:TravelLimits){
 const missing:string[]=[],issues:string[]=[]
 const valid=(n:number)=>Number.isFinite(n)&&n>=0
 let cost=0,walking=0
 if(limits.budget!==undefined&&(!valid(limits.budget)||!limits.currency?.trim()))issues.push('budget_limit')
 if(limits.walkingMinutes!==undefined&&!valid(limits.walkingMinutes))issues.push('walking_limit')
 for(const f of facts){
 if(limits.budget!==undefined){if(f.cost===undefined||!valid(f.cost)||!f.currency||f.currency!==limits.currency)missing.push('cost');else cost+=f.cost}
 if(limits.walkingMinutes!==undefined){if(f.walkingMinutes===undefined||!valid(f.walkingMinutes))missing.push('walking');else walking+=f.walkingMinutes}
 if(limits.accessible){if(f.accessible===false)issues.push('accessibility');else if(f.accessible!==true)missing.push('accessibility')}
 }
 if(limits.budget!==undefined&&cost>limits.budget)issues.push('budget_exceeded')
 if(limits.walkingMinutes!==undefined&&walking>limits.walkingMinutes)issues.push('walking_exceeded')
 return {missing:[...new Set(missing)],issues:[...new Set(issues)]}
}
