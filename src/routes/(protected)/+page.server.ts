const json = (r: Response) => r.json();
// export const prerender = true;
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async () => {
  // Return empty posts since we don't need the old API
  return { 
    posts: { posts: [] } 
  };
};
