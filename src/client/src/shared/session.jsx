import {createContext,useCallback,useContext,useEffect,useRef,useState} from 'react';
import {Navigate,useLocation} from 'react-router-dom';
import {request} from './api.js';
const Session = createContext(null);
const key = 'clubflow.pa3.session';
export const homes = {executive:'/executive', applicant:'/applicant', interviewer:'/interviewer'};
function readSession() {
  try {
    const stored = JSON.parse(sessionStorage.getItem(key));
    return stored?.token && Object.hasOwn(homes,stored.user?.role) ? stored : null;
  } catch {return null;}
}
export function SessionProvider({children}) {
  const location = useLocation();
  const [session,setSession] = useState(readSession);
  const [demoMinute,setDemoMinute] = useState(null);
  const activeSession = useRef(session);
  const api = useCallback(async (path, options) => {
    try {
      return await request(path,{...options,token:session?.token});
    } catch (error) {
      // A late response from a previous sign-in must not clear the new session.
      if (error.status === 401 && session?.token && activeSession.current === session) {
        activeSession.current = null;
        sessionStorage.removeItem(key);
        setSession({expired:true});
      }
      throw error;
    }
  },[session]);
  useEffect(() => {
    if (session?.expired && location.pathname === '/login') setSession(null);
  },[session,location.pathname]);
  async function advanceClock(now) {
    const result = await api('/api/demo/clock',{method:'PATCH',body:{now}});
    if (activeSession.current === session) setDemoMinute(result.now);
  }
  async function signIn(body) {
    const result = await request('/api/auth/login',{method:'POST',body});
    sessionStorage.setItem(key,JSON.stringify(result));
    activeSession.current = result;
    setDemoMinute(null);
    setSession(result);
    return result.user;
  }
  function signOut() {
    activeSession.current = null;
    sessionStorage.removeItem(key);
    setSession({signedOutAt:location.key});
  }
  if (session?.expired && location.pathname !== '/login') {
    const from = location.pathname + location.search + location.hash;
    return <Navigate replace to="/login" state={{from,sessionExpired:true}}/>;
  }
  return <Session.Provider value={{user:session?.user,signedOutAt:session?.signedOutAt,api,signIn,signOut,demoMinute,advanceClock}}>{children}</Session.Provider>;
}
export const useSession = () => useContext(Session);
export function Guard({role,children}) {
  const location = useLocation();
  const {user,signedOutAt} = useSession();
  if (!user) {
    const state = signedOutAt === location.key ? undefined : {
      from:location.pathname + location.search + location.hash
    };
    return <Navigate replace to="/login" state={state}/>;
  }
  if (user.role !== role) return <Navigate replace to={homes[user.role]}/>;
  return children;
}
