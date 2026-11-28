
import { redirect } from 'next/navigation';

export const dynamicParams = false;

/**
 * Kwa ajili ya Static Export, tunatengeneza kurasa moja ya mfano tu.
 * Mfumo unatumia /students/profile?id=... kwa uendeshaji wa haraka kwenye Spark Plan.
 */
export async function generateStaticParams() {
  return [{ id: 'view' }];
}

export default function StudentIdPage() {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center p-10 text-center space-y-4">
      <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
      <h2 className="text-xl font-black text-primary uppercase tracking-tighter">Inahamisha...</h2>
      <p className="text-[10px] font-bold text-primary/60 uppercase tracking-widest leading-relaxed">
        Tafadhali tumia ukurasa wa 'Orodha ya Majina' kufikia wasifu wa mwanafunzi kupitia Profile Link.
      </p>
    </div>
  );
}
