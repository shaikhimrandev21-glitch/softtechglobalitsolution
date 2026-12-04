import { createFileRoute, Outlet } from '@tanstack/react-router';
import { overviewQuery } from '@/lib/blog/queries';
import { BlogShell } from '@/components/blog/shell';
import { Button } from '@/components/ui/button';
import { useBlogAuth } from '@/components/blog/auth-context';
export const Route=createFileRoute('/_authenticated/admin')({loader:({context})=>context.queryClient.ensureQueryData(overviewQuery()),component:()=> <BlogShell admin><Outlet/></BlogShell>,errorComponent:AccessError});
function AccessError(){const {signOut}=useBlogAuth();return <BlogShell><div className="mx-auto max-w-xl py-16"><h1 className="text-3xl font-bold">Admin panel unavailable</h1><p className="mt-5 text-muted-foreground">Your local sign-in may have expired. Sign out and sign in again to continue.</p><Button className="mt-6" onClick={()=>void signOut()}>Sign out</Button></div></BlogShell>;}
