
"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Info } from "lucide-react";

export function FeedbackGenerator() {
  return (
    <Card className="border-4 border-primary/20 bg-primary/5 rounded-[2rem] shadow-lg">
      <CardHeader className="py-4">
        <CardTitle className="text-sm font-black text-primary uppercase tracking-widest flex items-center gap-2">
          <Info className="h-4 w-4" /> AI Notice
        </CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-[10px] font-bold text-primary/60 uppercase leading-relaxed">
          AI-powered student feedback has been disabled to maintain Spark Plan compatibility. Academic records remain fully functional.
        </p>
      </CardContent>
    </Card>
  );
}
