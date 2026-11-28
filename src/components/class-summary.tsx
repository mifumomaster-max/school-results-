"use client";

import { useTracker } from "@/lib/store";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { BookOpen, TrendingUp } from "lucide-react";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip as ChartTooltip, 
} from 'recharts';
import { ChartContainer, ChartConfig } from "@/components/ui/chart";

export function ClassSummary() {
  const { subjects, getAverageForSubject } = useTracker();

  const data = subjects.map(s => ({
    name: s.name,
    average: getAverageForSubject(s.id),
  }));

  const chartConfig = {
    average: {
      label: "Class Average",
      color: "hsl(var(--primary))",
    },
  } satisfies ChartConfig;

  return (
    <div className="grid gap-6 md:grid-cols-2">
      <Card className="shadow-sm border-amber-100">
        <CardHeader>
          <div className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-primary" />
            <CardTitle>Subject Averages</CardTitle>
          </div>
          <CardDescription>Performance comparison across all departments</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-[300px] w-full">
            <ChartContainer config={chartConfig}>
              <BarChart data={data}>
                <CartesianGrid vertical={false} strokeDasharray="3 3" stroke="hsl(var(--muted))" />
                <XAxis 
                  dataKey="name" 
                  tickLine={false} 
                  axisLine={false} 
                  tick={{ fill: 'hsl(var(--muted-foreground))' }} 
                />
                <YAxis 
                  domain={[0, 100]} 
                  tickLine={false} 
                  axisLine={false}
                  tick={{ fill: 'hsl(var(--muted-foreground))' }} 
                />
                <ChartTooltip content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    return (
                      <div className="rounded-lg border bg-background p-2 shadow-md">
                        <p className="font-semibold text-primary">{payload[0].payload.name}</p>
                        <p className="text-sm">Avg Score: {payload[0].value}%</p>
                      </div>
                    );
                  }
                  return null;
                }} />
                <Bar dataKey="average" fill="var(--color-average)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ChartContainer>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {subjects.map((subject) => {
          const avg = getAverageForSubject(subject.id);
          return (
            <Card key={subject.id} className="shadow-sm border-amber-50 hover:border-primary/20 transition-all">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="p-2 bg-amber-50 rounded-lg">
                    <BookOpen className="h-6 w-6 text-primary" />
                  </div>
                  <span className="text-2xl font-bold text-primary">{avg}%</span>
                </div>
                <h3 className="font-semibold text-lg">{subject.name}</h3>
                <p className="text-sm text-muted-foreground">{subject.teacher}</p>
                <div className="mt-4 w-full bg-secondary h-2 rounded-full overflow-hidden">
                  <div 
                    className="bg-primary h-full transition-all duration-1000" 
                    style={{ width: `${avg}%` }} 
                  />
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}