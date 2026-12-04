import {createContext,useCallback,useContext,useState} from 'react';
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
  const api = useCallback((path, options) => request(path,{...options,token:session?.token}),[session]);
  async function signIn(body) {
    const result = await request('/api/auth/login',{method:'POST',body});
    sessionStorage.setItem(key,JSON.stringify(result));
    setSession(result);
    return result.user;
  }
  function signOut() {
    sessionStorage.removeItem(key);
    setSession({signedOutAt:location.key});
  }
  return <Session.Provider value={{user:session?.user,signedOutAt:session?.signedOutAt,api,signIn,signOut}}>{children}</Session.Provider>;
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
