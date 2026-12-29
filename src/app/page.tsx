import { getLibrary } from '@/lib/db/queries';
import { HomeView } from '@/components/HomeView';

export const dynamic = 'force-dynamic';

export default async function Home() {
  return <HomeView library={await getLibrary()} />;
}
