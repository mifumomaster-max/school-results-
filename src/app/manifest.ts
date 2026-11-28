
import { MetadataRoute } from 'next';

export const dynamic = 'force-static';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'HKDC Management System',
    short_name: 'HKDC',
    description: 'THE HITLERS KIDSZONE DAYCARE CENTER Management System',
    start_url: '/',
    display: 'standalone',
    background_color: '#ecd999',
    theme_color: '#826105',
    icons: [
      {
        src: 'https://placehold.co/192x192/826105/ffffff.png?text=HKDC',
        sizes: '192x192',
        type: 'image/png',
      },
      {
        src: 'https://placehold.co/512x512/826105/ffffff.png?text=HKDC',
        sizes: '512x512',
        type: 'image/png',
      },
    ],
  };
}
