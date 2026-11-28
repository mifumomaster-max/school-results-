
"use client";
import { Card, CardContent } from "@/components/ui/card";
import { Images } from "lucide-react";
import Image from "next/image";

export default function GalleryPage() {
  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <h1 className="text-3xl font-bold font-headline text-primary">School Gallery</h1>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
          <Card key={i} className="overflow-hidden border-none shadow-sm">
            <CardContent className="p-0">
              <Image 
                src={`https://picsum.photos/seed/school${i}/400/300`} 
                alt="School Image" 
                width={400} 
                height={300}
                className="hover:scale-105 transition-transform"
              />
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
