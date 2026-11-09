import {accounts,findAccount,visitor} from './accounts.js';

export const SESSION_KEY='clubflow.pa2.session.v1';
/**
 * Which sample account is active in this browser. With no stored choice the Executive is used,
 * so the three management screens open directly as before. Signing out stores an explicit visitor.
 */
export function createSession(storage){
  let userId=accounts[0].id,warning='';
  try{const raw=storage?.getItem(SESSION_KEY);if(raw){const parsed=JSON.parse(raw);userId=parsed?.userId===null?null:findAccount(parsed?.userId)?parsed.userId:userId;}}catch{}
  const choose=next=>{
    try{if(!storage)throw Error();storage.setItem(SESSION_KEY,JSON.stringify({userId:next}));userId=next;warning='';return true;}
    catch{warning='Trình duyệt chưa lưu được tài khoản. Hãy bật lưu trữ và thử lại.';return false;}
  };
  return {
    getUser:()=>userId?findAccount(userId)||visitor:visitor,
    getMeta:()=>({warning}),
    signIn(id){return !!findAccount(id)&&choose(id);},
    signOut(){return choose(null);}
  };
}
